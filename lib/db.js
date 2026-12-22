import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

export const CHECKS = ['owner', 'title', 'court', 'zoning', 'environment', 'site'];
export const STAGES = ['new', 'contacted', 'documents', 'visit', 'negotiation', 'registration', 'closed', 'lost'];
export const now = () => new Date().toISOString();
export const sha = s => createHash('sha256').update(String(s)).digest('hex');
export const token = () => randomBytes(32).toString('base64url');
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const code = (n = 7) => [...randomBytes(n)].map(b => ALPHA[b % 32]).join('');

export function hashPassword(p) {
  const salt = randomBytes(16);
  return salt.toString('hex') + ':' + scryptSync(p, salt, 64).toString('hex');
}
export function checkPassword(p, stored) {
  const [salt, hash] = (stored || '00:00').split(':');
  const a = scryptSync(String(p), Buffer.from(salt, 'hex'), 64), b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

export function openDb(dir) {
  mkdirSync(join(dir, 'files'), { recursive: true });
  const db = new DatabaseSync(join(dir, 'resalewala.db'));
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000;
  CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, role TEXT, pass TEXT, active INTEGER DEFAULT 1, created TEXT);
  CREATE TABLE IF NOT EXISTS partners(id INTEGER PRIMARY KEY, kind TEXT, name TEXT, firm TEXT, phone TEXT UNIQUE, email TEXT, rera TEXT, service TEXT, area TEXT, pass TEXT, status TEXT DEFAULT 'pending', sample INTEGER DEFAULT 0, created TEXT);
  CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, kind TEXT, who INTEGER, expires TEXT);
  CREATE TABLE IF NOT EXISTS listings(id INTEGER PRIMARY KEY, code TEXT UNIQUE, status TEXT DEFAULT 'draft', sample INTEGER DEFAULT 0, type TEXT, title TEXT, title_hi TEXT, title_mr TEXT, about TEXT, district TEXT, taluka TEXT, village TEXT, lat REAL, lng REAL, area_sqm REAL, price INTEGER, bulk INTEGER DEFAULT 0, road TEXT, water TEXT, power TEXT, tenure TEXT, travel TEXT, gat TEXT, owner_name TEXT, owner_phone TEXT, checks TEXT DEFAULT '{}', photos TEXT DEFAULT '[]', partner_id INTEGER REFERENCES partners(id), created TEXT, updated TEXT);
  CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY, code TEXT UNIQUE, status TEXT DEFAULT 'pending', sample INTEGER DEFAULT 0, partner_id INTEGER REFERENCES partners(id), name TEXT, developer TEXT, district TEXT, taluka TEXT, about TEXT, price_from INTEGER, plot_from REAL, plot_to REAL, plots_total INTEGER, plots_left INTEGER, rera TEXT, na_order TEXT, photo TEXT, created TEXT);
  CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, ref TEXT UNIQUE, kind TEXT, name TEXT, phone TEXT, email TEXT, lang TEXT, message TEXT, data TEXT DEFAULT '{}', listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL, project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL, partner_id INTEGER REFERENCES partners(id), stage TEXT DEFAULT 'new', assigned INTEGER REFERENCES users(id), sample INTEGER DEFAULT 0, upload TEXT, created TEXT, due TEXT, contacted TEXT);
  CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE, at TEXT, by TEXT, text TEXT, public INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY, lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE, listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE, job_id INTEGER, name TEXT, mime TEXT, size INTEGER, access TEXT DEFAULT 'desk', created TEXT);
  CREATE TABLE IF NOT EXISTS clients(id INTEGER PRIMARY KEY, partner_id INTEGER REFERENCES partners(id) ON DELETE CASCADE, name TEXT, phone TEXT, listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE, created TEXT, expires TEXT);
  CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY, partner_id INTEGER REFERENCES partners(id) ON DELETE CASCADE, listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE, task TEXT, note TEXT, due TEXT, status TEXT DEFAULT 'assigned', reply TEXT, created TEXT);
  CREATE TABLE IF NOT EXISTS grants(id INTEGER PRIMARY KEY, lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE, listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE, hash TEXT UNIQUE, signed_name TEXT, nda_text TEXT, status TEXT DEFAULT 'pending', created TEXT, expires TEXT);
  CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, at TEXT, who TEXT, action TEXT, target TEXT);
  CREATE INDEX IF NOT EXISTS i1 ON leads(created); CREATE INDEX IF NOT EXISTS i2 ON events(lead_id); CREATE INDEX IF NOT EXISTS i3 ON clients(phone);`);
  /* Columns added after version 1.0. Safe to run on every start. */
  const have = new Set(db.prepare('PRAGMA table_info(listings)').all().map(c => c.name));
  for (const [c, type] of [['measured_sqm', 'REAL'], ['rr_rate', 'REAL'], ['band_low', 'REAL'], ['band_high', 'REAL'], ['price_source', 'TEXT'], ['history', "TEXT DEFAULT '[]'"], ['boundary', "TEXT DEFAULT '[]'"], ['video', 'TEXT']]) if (!have.has(c)) db.exec(`ALTER TABLE listings ADD COLUMN ${c} ${type}`);
  db.exec(`CREATE TABLE IF NOT EXISTS market(id INTEGER PRIMARY KEY, kind TEXT, district TEXT, taluka TEXT, village TEXT, date TEXT, area_sqm REAL, rate REAL, source TEXT, sample INTEGER DEFAULT 0, created TEXT)`);
  const q = {};
  const st = sql => (q[sql] ??= db.prepare(sql));
  return {
    raw: db,
    all: (sql, ...a) => st(sql).all(...a).map(r => ({ ...r })),
    get: (sql, ...a) => { const r = st(sql).get(...a); return r && { ...r }; },
    run: (sql, ...a) => st(sql).run(...a),
    insert(table, o) {
      const k = Object.keys(o);
      return Number(st(`INSERT INTO ${table}(${k}) VALUES(${k.map(() => '?')})`).run(...k.map(x => o[x] ?? null)).lastInsertRowid);
    },
    update(table, id, o) {
      const k = Object.keys(o);
      if (k.length) st(`UPDATE ${table} SET ${k.map(x => x + '=?')} WHERE id=?`).run(...k.map(x => o[x] ?? null), id);
    },
    tx(fn) { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } }
  };
}

/* Callback promise: 15 minutes inside Mon–Sat 9:30–19:00 IST, otherwise 15 minutes after the desk next opens. */
export function callbackDue(from = new Date()) {
  const ist = new Date(from.getTime() + 330 * 6e4);
  const mins = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const open = 570, close = 1140;
  if (ist.getUTCDay() !== 0 && mins >= open && mins < close) return new Date(from.getTime() + 15 * 6e4).toISOString();
  if (mins >= close || ist.getUTCDay() === 0) ist.setUTCDate(ist.getUTCDate() + 1);
  if (ist.getUTCDay() === 0) ist.setUTCDate(ist.getUTCDate() + 1);
  ist.setUTCHours(9, 45, 0, 0);
  return new Date(ist.getTime() - 330 * 6e4).toISOString();
}
