import http from 'node:http';
import { readFileSync, existsSync, statSync, createReadStream, writeFileSync, unlinkSync } from 'node:fs';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { openDb, CHECKS, STAGES, now, sha, token, code, hashPassword, checkPassword, callbackDue } from './lib/db.js';
import { seed, clearSamples } from './lib/seed.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
if (existsSync(join(ROOT, '.env'))) for (const l of readFileSync(join(ROOT, '.env'), 'utf8').split('\n')) {
  const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim();
}
const env = process.env, PUB = join(ROOT, 'public'), DATA = env.DATA_DIR || join(ROOT, 'data');
const db = openDb(DATA);
seed(db, env);
const SITE = (env.SITE_URL || '').replace(/\/$/, ''), SECURE = SITE.startsWith('https');

/* ---------- helpers ---------- */
class Bad extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (msg, s = 400) => { throw new Bad(s, msg); };
const str = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const need = (v, label, max) => str(v, max) || bad(`${label} is required`);
const num = (v, lo = 0, hi = 1e12) => { if (v === '' || v == null) return null; const n = Number(v); if (!Number.isFinite(n) || n < lo || n > hi) bad('Please check the numbers'); return n; };
const oneOf = (v, list, label) => list.includes(v) ? v : bad(`Choose a valid ${label}`);
/* Accepts Indian mobiles in any common format, or an international number with a + sign. */
const phone = v => {
  const raw = str(v, 30), d = raw.replace(/\D/g, '');
  const local = d.replace(/^(0|91)(?=\d{10}$)/, '');
  if (/^[6-9]\d{9}$/.test(local)) return local;
  if (raw.startsWith('+') && d.length >= 8 && d.length <= 15) return '+' + d;
  return bad('Enter a valid mobile number. Outside India, start with + and the country code');
};
const email = v => { const e = str(v, 120).toLowerCase(); return !e || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : bad('Enter a valid email address'); };
const json = (res, body, status = 200, h = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h }); res.end(JSON.stringify(body)); };
const audit = (who, action, target = '') => db.insert('audit', { at: now(), who, action, target: String(target) });
const event = (lead_id, by, text, pub = 0) => db.insert('events', { lead_id, at: now(), by, text, public: pub });
const parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const settings = () => Object.fromEntries(db.all('SELECT key,value FROM settings').map(r => [r.key, r.value]));

const hits = new Map();
const limit = (key, max, mins) => {
  const t = Date.now(), a = (hits.get(key) || []).filter(x => x > t - mins * 6e4);
  if (a.length >= max) bad('Too many attempts. Please wait a few minutes and try again', 429);
  a.push(t); hits.set(key, a);
};
setInterval(() => { const t = Date.now() - 36e5; for (const [k, a] of hits) if (a.at(-1) < t) hits.delete(k); db.run('DELETE FROM sessions WHERE expires<?', now()); }, 6e5).unref();

const read = (req, max) => new Promise((ok, no) => {
  const parts = []; let n = 0;
  req.on('data', c => { n += c.length; if (n > max) { no(new Bad(413, 'That file is too large. The limit is 12 MB')); req.resume(); } else parts.push(c); });
  req.on('end', () => ok(Buffer.concat(parts))); req.on('error', no);
});
const sniff = b => b.subarray(0, 5).toString() === '%PDF-' ? 'application/pdf' : b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b.subarray(1, 4).toString() === 'PNG' ? 'image/png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : null;
async function saveFile(c, extra, imagesOnly) {
  const buf = await read(c.req, 12 * 1048576), mime = sniff(buf);
  if (!mime || (imagesOnly && mime === 'application/pdf')) bad(imagesOnly ? 'Upload a JPG, PNG or WebP photo' : 'Upload a PDF, JPG, PNG or WebP file');
  const id = randomUUID();
  writeFileSync(join(DATA, 'files', id), buf);
  db.insert('files', { id, name: str(c.url.searchParams.get('name'), 120) || 'document', mime, size: buf.length, created: now(), ...extra });
  return id;
}
const sendFile = (res, f, download) => {
  const p = join(DATA, 'files', f.id); if (!existsSync(p)) bad('File not found', 404);
  res.writeHead(200, { 'Content-Type': f.mime, 'Content-Length': statSync(p).size, 'Content-Security-Policy': "default-src 'none'", 'Cache-Control': download ? 'private, no-store' : 'public, max-age=86400', 'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(f.name)}` });
  createReadStream(p).pipe(res);
};
const removeFile = id => { db.run('DELETE FROM files WHERE id=?', id); try { unlinkSync(join(DATA, 'files', id)); } catch {} };

/* ---------- sessions ---------- */
const cookieName = k => k === 'staff' ? 'rw_desk' : 'rw_partner';
const setCookie = (kind, v, age) => `${cookieName(kind)}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${SECURE ? '; Secure' : ''}`;
function session(req, kind) {
  const m = (req.headers.cookie || '').match(new RegExp(`(?:^|; )${cookieName(kind)}=([\\w-]+)`));
  if (!m) return null;
  const s = db.get('SELECT * FROM sessions WHERE hash=? AND kind=? AND expires>?', sha(m[1]), kind, now());
  if (!s) return null;
  return kind === 'staff' ? db.get('SELECT id,name,email,role FROM users WHERE id=? AND active=1', s.who) : db.get("SELECT * FROM partners WHERE id=? AND status!='rejected'", s.who);
}
function startSession(res, kind, who, body) {
  const t = token(), days = kind === 'staff' ? 1 : 14;
  db.insert('sessions', { hash: sha(t), kind, who, expires: new Date(Date.now() + days * 864e5).toISOString() });
  json(res, body, 200, { 'Set-Cookie': setCookie(kind, t, days * 86400) });
}
const DUMMY = hashPassword(token());
const staff = c => c.staff ??= session(c.req, 'staff') || bad('Please sign in', 401);
const admin = c => staff(c).role === 'admin' ? c.staff : bad('Only an admin can do this', 403);
const partner = (c, kind) => { const p = c.partner ??= session(c.req, 'partner') || bad('Please sign in', 401); if (kind && (p.status !== 'approved' || p.kind !== kind)) bad('Your account needs approval from the Land Desk first', 403); return p; };

/* ---------- shaping ---------- */
const TYPES = ['agri', 'na', 'commercial', 'coastal', 'eco'];
const badge = (checks, sample) => { const s = CHECKS.map(k => checks[k]?.status || 'pending'); return s.includes('fail') ? 'issue' : s.every(x => x === 'pass') ? (sample ? 'sample' : 'verified') : 'progress'; };
function publicListing(l) {
  const checks = parse(l.checks, {}), hide = !!l.bulk, r = x => x == null ? null : Math.round(x * (hide ? 10 : 200)) / (hide ? 10 : 200);
  const out = {}; for (const k of ['code', 'type', 'title', 'title_hi', 'title_mr', 'about', 'district', 'taluka', 'area_sqm', 'price', 'road', 'water', 'power', 'tenure', 'travel', 'updated', 'status']) out[k] = l[k];
  const history = parse(l.history, []).map(({ year, event, summary }) => ({ year, event, summary })); // mutation numbers stay private: they lead straight to the survey number
  return { ...out, history, video: l.video || '', match: l.measured_sqm && l.area_sqm ? Math.max(0, Math.round((1 - Math.abs(l.measured_sqm - l.area_sqm) / l.area_sqm) * 1000) / 10) : null, measured_sqm: l.measured_sqm, rr_rate: l.rr_rate, band_low: l.band_low, band_high: l.band_high, price_source: l.price_source || '', bulk: hide, sample: !!l.sample, via: !!l.partner_id, village: hide ? '' : l.village, lat: r(l.lat), lng: r(l.lng), photos: parse(l.photos, []), badge: badge(checks, l.sample), checks: CHECKS.map(k => ({ key: k, status: checks[k]?.status || 'pending', date: checks[k]?.date || '', note: checks[k]?.note || '' })) };
}
const liveListing = c => db.get("SELECT * FROM listings WHERE code=? AND status='live'", str(c, 20).toUpperCase());
const publicProject = p => ({ code: p.code, sample: !!p.sample, name: p.name, developer: p.developer, district: p.district, taluka: p.taluka, about: p.about, price_from: p.price_from, plot_from: p.plot_from, plot_to: p.plot_to, plots_total: p.plots_total, plots_left: p.plots_left, rera: p.rera, na_order: p.na_order, photo: p.photo });
const nextCode = (prefix, table) => { for (;;) { const c = prefix + code(5); if (!db.get(`SELECT id FROM ${table} WHERE code=?`, c)) return c; } };

/* ---------- leads ---------- */
const KINDS = ['enquiry', 'callback', 'visit', 'sell', 'build', 'alert', 'nda', 'project'];
function createLead(b, extra = {}) {
  const kind = oneOf(b.kind, KINDS, 'request type'), ph = phone(b.phone);
  if (b.consent !== true) bad('Please agree to be contacted about this request');
  const l = b.listing ? liveListing(b.listing) || bad('This land is no longer listed', 404) : null;
  const p = b.project ? db.get("SELECT * FROM projects WHERE code=? AND status='live'", str(b.project, 20)) || bad('This project is no longer listed', 404) : null;
  const data = {}; for (const [k, v] of Object.entries(b.data || {}).slice(0, 25)) data[str(k, 30)] = str(v, 300);
  /* A buyer already registered by a channel partner stays credited to that partner. */
  const lock = l && db.get('SELECT partner_id FROM clients WHERE phone=? AND listing_id=? AND expires>? ORDER BY id LIMIT 1', ph, l.id, now());
  const up = token(), ref = code();
  const id = db.insert('leads', { ref, kind, name: need(b.name, 'Name', 80), phone: ph, email: email(b.email), lang: ['en', 'hi', 'mr'].includes(b.lang) ? b.lang : 'en', message: str(b.message, 1500), data: JSON.stringify(data), listing_id: l?.id, project_id: p?.id, partner_id: lock?.partner_id ?? p?.partner_id, upload: sha(up), created: now(), due: callbackDue(), ...extra });
  event(id, 'Website', 'Request received', 1);
  if (env.LEAD_WEBHOOK_URL) fetch(env.LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref, kind, name: b.name, phone: ph, email: b.email, lang: b.lang, message: b.message, listing: l?.code, data }), signal: AbortSignal.timeout(8000) }).catch(e => console.error('Lead webhook failed:', e.message));
  return { id, ref, upload: up, due: callbackDue(), listing: l };
}
function matchAlerts(l) {
  let n = 0;
  for (const a of db.all("SELECT * FROM leads WHERE kind='alert' AND stage NOT IN('closed','lost')")) {
    const f = parse(a.data, {});
    if ((f.type && (f.type === 'bulk' ? !l.bulk : f.type !== l.type)) || (f.district && f.district !== l.district) || (f.max && (!l.price || l.price > +f.max)) || (f.minArea && l.area_sqm < +f.minArea)) continue;
    event(a.id, 'System', `New match: ${l.code} · ${l.title}. Tell the buyer.`);
    db.update('leads', a.id, { stage: 'new', due: callbackDue(), contacted: null }); n++;
  }
  return n;
}

/* ---------- routes ---------- */
const routes = [];
const on = (method, path, fn) => routes.push([method, new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn]);

on('GET', '/api/config', (c, res) => {
  const s = settings(), st = session(c.req, 'staff'), p = session(c.req, 'partner');
  json(res, { whatsapp: s.whatsapp || '', phone: s.phone || '', email: s.email || '', address: s.address || '', rera: s.rera || '', staff: st && { name: st.name, role: st.role }, partner: p && { name: p.name, kind: p.kind, status: p.status }, samples: !!db.get("SELECT id FROM listings WHERE sample=1 AND status='live' LIMIT 1") });
});
on('GET', '/api/listings', (c, res) => json(res, db.all("SELECT * FROM listings WHERE status='live' ORDER BY sample, CASE WHEN sample THEN id END, updated DESC").map(publicListing)));
on('GET', '/api/listings/:code', (c, res) => json(res, publicListing(liveListing(c.p.code) || bad('This land is no longer listed', 404))));
on('GET', '/api/projects', (c, res) => json(res, db.all("SELECT * FROM projects WHERE status='live' ORDER BY sample,id DESC").map(publicProject)));
on('GET', '/api/demand', (c, res) => {
  const d = str(c.url.searchParams.get('district'), 60), since = new Date(Date.now() - 90 * 864e5).toISOString();
  const n = db.get("SELECT count(DISTINCT e.phone) n FROM leads e LEFT JOIN listings l ON l.id=e.listing_id WHERE e.sample=0 AND e.kind IN('enquiry','visit','alert','nda') AND e.created>? AND (l.district=? OR json_extract(e.data,'$.district')=?)", since, d, d).n;
  const r = db.get("SELECT count(*) n, min(price/(area_sqm*10.7639)) lo, max(price/(area_sqm*10.7639)) hi FROM listings WHERE status='live' AND sample=0 AND price>0 AND district=?", d);
  json(res, { buyers: n >= 5 ? n : null, listings: r.n, low: r.n >= 3 ? Math.round(r.lo) : null, high: r.n >= 3 ? Math.round(r.hi) : null });
});
on('GET', '/api/rates', (c, res) => {
  const d = str(c.url.searchParams.get('district'), 60), k = str(c.url.searchParams.get('taluka'), 60);
  if (!k) return json(res, db.all('SELECT DISTINCT district,taluka FROM market ORDER BY district,taluka'));
  const sales = db.all("SELECT village,date,area_sqm,rate,source,sample FROM market WHERE kind='sale' AND district=? AND taluka=? ORDER BY date DESC LIMIT 12", d, k);
  const s = sales.map(x => x.rate).sort((a, b) => a - b), n = s.length;
  json(res, { sales, median: n >= 3 ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null, rr: db.get("SELECT rate,date,source,sample FROM market WHERE kind='rr' AND district=? AND taluka=? ORDER BY date DESC LIMIT 1", d, k) || null });
});
on('POST', '/api/leads', (c, res) => {
  limit('lead:' + c.ip, 12, 30);
  if (c.b.website) return json(res, { ref: code(), due: callbackDue() }); // hidden field: only bots fill it
  if (c.b.kind === 'nda') bad('Use the NDA form');
  const r = createLead(c.b); json(res, { ref: r.ref, upload: r.upload, due: r.due });
});
on('PUT', '/api/leads/:ref/files', async (c, res) => {
  limit('up:' + c.ip, 40, 60);
  const l = db.get('SELECT * FROM leads WHERE ref=?', c.p.ref);
  if (!l || l.upload !== sha(c.req.headers['x-upload'] || '') || Date.parse(l.created) < Date.now() - 864e5) bad('This upload link has expired', 403);
  if (db.get('SELECT count(*) n FROM files WHERE lead_id=?', l.id).n >= 10) bad('You can attach up to 10 files');
  await saveFile(c, { lead_id: l.id }); event(l.id, 'Website', 'Document received', 1); json(res, { ok: true });
});
on('POST', '/api/track', (c, res) => {
  limit('track:' + c.ip, 20, 15);
  const l = db.get('SELECT * FROM leads WHERE ref=? AND phone=?', str(c.b.ref, 12).toUpperCase(), phone(c.b.phone)) || bad('We could not find that request. Check the reference and mobile number', 404);
  const li = l.listing_id && db.get('SELECT code,title,title_hi,title_mr FROM listings WHERE id=?', l.listing_id);
  json(res, { ref: l.ref, kind: l.kind, stage: l.stage, created: l.created, listing: li, data: l.kind === 'visit' ? parse(l.data, {}) : {}, events: db.all('SELECT at,text FROM events WHERE lead_id=? AND public=1 ORDER BY id DESC', l.id) });
});

/* NDA vault for bulk land */
on('POST', '/api/nda', (c, res) => {
  limit('nda:' + c.ip, 8, 60);
  if (c.b.agree !== true) bad('Please read and accept the NDA');
  const signed = need(c.b.signed, 'Your full name as signature', 80);
  const r = db.tx(() => {
    const x = createLead({ ...c.b, kind: 'nda' }), t = token();
    if (!x.listing) bad('Choose a listing');
    db.insert('grants', { lead_id: x.id, listing_id: x.listing.id, hash: sha(t), signed_name: signed, nda_text: need(c.b.text, 'NDA text', 5000), created: now() });
    event(x.id, 'Website', 'NDA accepted. Waiting for Land Desk approval', 1);
    return { ref: x.ref, token: t, due: x.due };
  });
  json(res, r);
});
const grant = c => { const g = db.get('SELECT * FROM grants WHERE hash=?', sha(c.req.headers['x-vault'] || '')); return g || bad('No NDA found for this device', 403); };
on('GET', '/api/vault', (c, res) => {
  const g = grant(c); if (g.status === 'approved' && g.expires < now()) return json(res, { status: 'expired' });
  if (g.status !== 'approved') return json(res, { status: g.status });
  const l = db.get('SELECT * FROM listings WHERE id=?', g.listing_id); audit('NDA: ' + g.signed_name, 'Viewed bulk records', l.code);
  json(res, { status: 'approved', expires: g.expires, village: l.village, gat: l.gat, lat: l.lat, lng: l.lng, boundary: parse(l.boundary, []), history: parse(l.history, []), files: db.all("SELECT id,name,size FROM files WHERE listing_id=? AND access='nda'", l.id) });
});
on('GET', '/api/vault/files/:id', (c, res) => {
  const g = grant(c); if (g.status !== 'approved' || g.expires < now()) bad('Access has ended', 403);
  const f = db.get("SELECT * FROM files WHERE id=? AND listing_id=? AND access='nda'", c.p.id, g.listing_id) || bad('File not found', 404);
  audit('NDA: ' + g.signed_name, 'Downloaded file', f.name); sendFile(res, f, true);
});

/* Partners, vendors and developers */
on('POST', '/api/partner/register', (c, res) => {
  limit('preg:' + c.ip, 6, 60);
  const b = c.b, kind = oneOf(b.kind, ['channel', 'vendor', 'developer'], 'partner type'), ph = phone(b.phone);
  if (String(b.password || '').length < 10) bad('Use a password of at least 10 characters');
  if (b.consent !== true) bad('Please accept the partner terms');
  if (kind === 'channel') need(b.rera, 'MahaRERA agent number');
  if (db.get('SELECT id FROM partners WHERE phone=?', ph)) bad('This mobile number is already registered. Please sign in');
  const id = db.insert('partners', { kind, phone: ph, name: need(b.name, 'Name', 80), firm: str(b.firm, 100), email: email(b.email), rera: str(b.rera, 40), service: kind === 'vendor' ? need(b.service, 'Service', 40) : '', area: str(b.area, 120), pass: hashPassword(b.password), created: now() });
  startSession(res, 'partner', id, { ok: true });
});
on('POST', '/api/partner/login', (c, res) => {
  const ph = phone(c.b.phone); limit('pl:' + c.ip, 12, 15); limit('pl:' + ph, 8, 15);
  const p = db.get("SELECT * FROM partners WHERE phone=? AND status!='rejected'", ph);
  if (!checkPassword(str(c.b.password, 200), p?.pass || DUMMY) || !p?.pass) bad('Mobile number or password is incorrect', 401);
  startSession(res, 'partner', p.id, { ok: true });
});
const logout = kind => (c, res) => { const m = (c.req.headers.cookie || '').match(new RegExp(`${cookieName(kind)}=([\\w-]+)`)); if (m) db.run('DELETE FROM sessions WHERE hash=?', sha(m[1])); json(res, { ok: true }, 200, { 'Set-Cookie': setCookie(kind, '', 0) }); };
on('POST', '/api/partner/logout', logout('partner'));
on('GET', '/api/partner/me', (c, res) => {
  const p = partner(c), out = { me: { name: p.name, firm: p.firm, kind: p.kind, status: p.status, rera: p.rera, service: p.service } };
  if (p.status === 'approved') {
    if (p.kind === 'channel') {
      out.clients = db.all('SELECT c.name,c.phone,c.created,c.expires,l.code,l.title,(SELECT stage FROM leads e WHERE e.partner_id=c.partner_id AND e.phone=c.phone AND e.listing_id=c.listing_id ORDER BY e.id DESC LIMIT 1) stage FROM clients c JOIN listings l ON l.id=c.listing_id WHERE c.partner_id=? ORDER BY c.id DESC', p.id);
      out.mandates = db.all('SELECT code,title,status,district,taluka,price,created FROM listings WHERE partner_id=? ORDER BY id DESC', p.id);
    }
    if (p.kind === 'vendor') out.jobs = db.all('SELECT j.*,l.code,l.title,l.district,l.taluka,l.village FROM jobs j JOIN listings l ON l.id=j.listing_id WHERE j.partner_id=? ORDER BY j.status=\'done\', j.due', p.id);
    if (p.kind === 'developer') { out.projects = db.all('SELECT code,name,status,plots_total,plots_left,rera FROM projects WHERE partner_id=? ORDER BY id DESC', p.id); out.interest = db.all('SELECT e.ref,e.name,e.stage,e.created,p.name project FROM leads e JOIN projects p ON p.id=e.project_id WHERE p.partner_id=? ORDER BY e.id DESC', p.id); }
  }
  json(res, out);
});
on('POST', '/api/partner/clients', (c, res) => {
  const p = partner(c, 'channel'), l = liveListing(c.b.listing) || bad('Choose a listing'), ph = phone(c.b.phone);
  if (c.b.consent !== true) bad('Confirm that your client agreed to be registered');
  const r = db.tx(() => {
    const ex = db.get('SELECT partner_id,expires FROM clients WHERE phone=? AND listing_id=? AND expires>?', ph, l.id, now());
    if (ex) bad(ex.partner_id === p.id ? 'You have already registered this client for this land' : 'This client is already registered for this land', 409);
    if (db.get('SELECT id FROM leads WHERE phone=? AND listing_id=?', ph, l.id)) bad('This buyer has already contacted us directly about this land', 409);
    const expires = new Date(Date.now() + 90 * 864e5).toISOString();
    db.insert('clients', { partner_id: p.id, name: need(c.b.name, 'Client name', 80), phone: ph, listing_id: l.id, created: now(), expires });
    const x = createLead({ kind: 'enquiry', name: c.b.name, phone: ph, listing: l.code, consent: true, message: str(c.b.message, 500) }, { partner_id: p.id });
    event(x.id, p.firm || p.name, 'Client registered by channel partner'); return { expires };
  });
  json(res, r);
});
on('POST', '/api/partner/mandates', (c, res) => {
  const p = partner(c, 'channel'), b = c.b; if (b.consent !== true) bad('Confirm that you hold the owner’s written mandate');
  const cd = nextCode('RW-', 'listings');
  db.insert('listings', { code: cd, status: 'review', partner_id: p.id, type: oneOf(b.type, TYPES, 'land type'), title: need(b.title, 'Title', 120), district: need(b.district, 'District', 60), taluka: need(b.taluka, 'Taluka', 60), village: str(b.village, 60), gat: str(b.gat, 60), area_sqm: num(b.area_sqm, 1) || bad('Area is required'), price: num(b.price, 0), about: str(b.about, 1500), bulk: num(b.price) >= 1e8 ? 1 : 0, created: now(), updated: now() });
  audit(p.firm || p.name, 'Submitted mandate', cd); json(res, { code: cd });
});
on('POST', '/api/partner/projects', (c, res) => {
  const p = partner(c, 'developer'), b = c.b, cd = nextCode('PR-', 'projects'), tot = num(b.plots_total, 1, 1e5);
  db.insert('projects', { code: cd, partner_id: p.id, name: need(b.name, 'Project name', 100), developer: p.firm || p.name, district: need(b.district, 'District', 60), taluka: need(b.taluka, 'Taluka', 60), about: str(b.about, 1500), price_from: num(b.price_from), plot_from: num(b.plot_from), plot_to: num(b.plot_to), plots_total: tot, plots_left: num(b.plots_left, 0, tot ?? 1e5), rera: need(b.rera, 'MahaRERA project number', 40), na_order: str(b.na_order, 60), created: now() });
  audit(p.firm || p.name, 'Submitted project', cd); json(res, { code: cd });
});
const myJob = c => { const p = partner(c, 'vendor'); return db.get('SELECT * FROM jobs WHERE id=? AND partner_id=?', c.p.id, p.id) || bad('Job not found', 404); };
on('PATCH', '/api/partner/jobs/:id', (c, res) => { const j = myJob(c); db.update('jobs', j.id, { status: oneOf(c.b.status, ['accepted', 'done'], 'status'), reply: str(c.b.reply, 1500) || j.reply }); json(res, { ok: true }); });
on('PUT', '/api/partner/jobs/:id/files', async (c, res) => { const j = myJob(c); limit('up:' + c.ip, 40, 60); await saveFile(c, { job_id: j.id, listing_id: j.listing_id }); json(res, { ok: true }); });

/* Land Desk */
on('POST', '/api/desk/login', (c, res) => {
  const e = email(c.b.email); limit('dl:' + c.ip, 10, 15); limit('dl:' + e, 8, 15);
  const u = db.get('SELECT * FROM users WHERE email=? AND active=1', e);
  if (!checkPassword(str(c.b.password, 200), u?.pass || DUMMY) || !u) bad('Email or password is incorrect', 401);
  audit(u.name, 'Signed in'); startSession(res, 'staff', u.id, { ok: true });
});
on('POST', '/api/desk/logout', logout('staff'));
on('GET', '/api/desk/data', (c, res) => {
  const u = staff(c), files = db.all('SELECT id,lead_id,listing_id,job_id,name,mime,size,access,created FROM files');
  json(res, {
    me: u, settings: settings(), stages: STAGES,
    leads: db.all('SELECT e.*,l.code listing,l.title listing_title,p.name project,pa.firm partner FROM leads e LEFT JOIN listings l ON l.id=e.listing_id LEFT JOIN projects p ON p.id=e.project_id LEFT JOIN partners pa ON pa.id=e.partner_id ORDER BY e.id DESC LIMIT 1000').map(({ upload, ...l }) => ({ ...l, data: parse(l.data, {}), files: files.filter(f => f.lead_id === l.id) })),
    market: db.all('SELECT * FROM market ORDER BY id DESC'),
    listings: db.all('SELECT l.*,p.firm partner FROM listings l LEFT JOIN partners p ON p.id=l.partner_id ORDER BY l.id DESC').map(l => ({ ...l, checks: parse(l.checks, {}), photos: parse(l.photos, []), history: parse(l.history, []), boundary: parse(l.boundary, []), files: files.filter(f => f.listing_id === l.id && f.access !== 'public') })),
    partners: db.all('SELECT id,kind,name,firm,phone,email,rera,service,area,status,sample,created FROM partners ORDER BY status!=\'pending\', id DESC'),
    projects: db.all('SELECT * FROM projects ORDER BY status!=\'pending\', id DESC'),
    grants: db.all('SELECT g.id,g.status,g.signed_name,g.created,g.expires,l.code,l.title,e.phone,e.ref FROM grants g JOIN listings l ON l.id=g.listing_id JOIN leads e ON e.id=g.lead_id ORDER BY g.id DESC'),
    jobs: db.all('SELECT j.*,l.code,l.title,p.name vendor,p.service FROM jobs j JOIN listings l ON l.id=j.listing_id JOIN partners p ON p.id=j.partner_id ORDER BY j.id DESC').map(j => ({ ...j, files: files.filter(f => f.job_id === j.id) })),
    users: db.all('SELECT id,name,email,role,active FROM users'), audit: u.role === 'admin' ? db.all('SELECT * FROM audit ORDER BY id DESC LIMIT 100') : []
  });
});
on('GET', '/api/desk/leads/:id/events', (c, res) => { staff(c); json(res, db.all('SELECT * FROM events WHERE lead_id=? ORDER BY id DESC', c.p.id)); });
const STAGE_TEXT = { new: 'Request received', contacted: 'We have spoken with you', documents: 'Checking documents', visit: 'Site visit arranged', negotiation: 'Talks with the owner', registration: 'Registration in progress', closed: 'Completed', lost: 'Closed' };
on('PATCH', '/api/desk/leads/:id', (c, res) => {
  const u = staff(c), l = db.get('SELECT * FROM leads WHERE id=?', c.p.id) || bad('Not found', 404), b = c.b;
  if (b.stage && b.stage !== l.stage) { oneOf(b.stage, STAGES, 'stage'); db.update('leads', l.id, { stage: b.stage, contacted: b.stage === 'new' ? l.contacted : l.contacted || now() }); event(l.id, u.name, STAGE_TEXT[b.stage], 1); }
  if (b.assigned !== undefined) db.update('leads', l.id, { assigned: num(b.assigned) });
  if (str(b.note)) event(l.id, u.name, str(b.note, 1500), b.share === true ? 1 : 0);
  audit(u.name, 'Updated enquiry', l.ref); json(res, { ok: true });
});
const listingInput = b => {
  const o = {};
  for (const k of ['title', 'title_hi', 'title_mr', 'district', 'taluka', 'village', 'road', 'water', 'power', 'tenure', 'travel', 'gat', 'owner_name', 'owner_phone']) if (k in b) o[k] = str(b[k], 160);
  if ('about' in b) o.about = str(b.about, 3000);
  if ('type' in b) o.type = oneOf(b.type, TYPES, 'land type');
  if ('lat' in b) o.lat = num(b.lat, 15, 23); if ('lng' in b) o.lng = num(b.lng, 72, 81);
  if ('area_sqm' in b) o.area_sqm = num(b.area_sqm, 1); if ('price' in b) o.price = num(b.price);
  for (const k of ['measured_sqm', 'rr_rate', 'band_low', 'band_high']) if (k in b) o[k] = num(b[k]);
  if ('price_source' in b) o.price_source = str(b.price_source, 200);
  if ((o.rr_rate || o.band_low || o.band_high) && !o.price_source) bad('Add the source of the price figures');
  if (!!o.band_low !== !!o.band_high || o.band_low > o.band_high) bad('Enter both the lowest and highest price, lowest first');
  if ('video' in b) { o.video = str(b.video, 200); if (o.video && !/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(o.video)) bad('Use a YouTube link that starts with https://'); }
  if ('history' in b) o.history = JSON.stringify((Array.isArray(b.history) ? b.history : []).slice(0, 40).map(h => ({ year: str(h.year, 4), event: str(h.event, 80), no: str(h.no, 30), summary: str(h.summary, 300) })).filter(h => h.year && h.event));
  if ('boundary' in b) o.boundary = JSON.stringify((Array.isArray(b.boundary) ? b.boundary : []).slice(0, 1000).map(p => [num(p?.[0], 15, 23), num(p?.[1], 72, 81)]));
  if ('bulk' in b) o.bulk = b.bulk ? 1 : 0;
  if (b.checks) { const ch = {}; for (const k of CHECKS) { const x = b.checks[k] || {}; ch[k] = { status: oneOf(x.status || 'pending', ['pending', 'pass', 'review', 'fail'], 'check status'), date: /^\d{4}-\d\d-\d\d$/.test(x.date) ? x.date : '', note: str(x.note, 200) }; if (ch[k].status === 'pass' && !ch[k].date) ch[k].date = now().slice(0, 10); } o.checks = JSON.stringify(ch); }
  return o;
};
on('POST', '/api/desk/listings', (c, res) => { const u = staff(c), o = listingInput(c.b); need(o.title, 'Title'); const cd = nextCode('RW-', 'listings'); const id = db.insert('listings', { type: 'agri', ...o, code: cd, status: 'draft', created: now(), updated: now() }); audit(u.name, 'Created listing', cd); json(res, { id, code: cd }); });
on('PATCH', '/api/desk/listings/:id', (c, res) => {
  const u = staff(c), l = db.get('SELECT * FROM listings WHERE id=?', c.p.id) || bad('Not found', 404), o = listingInput(c.b); let alerts = 0;
  if (c.b.status && c.b.status !== l.status) {
    o.status = oneOf(c.b.status, ['draft', 'review', 'live', 'sold', 'withdrawn'], 'status');
    const n = { ...l, ...o }, ch = parse(n.checks, {});
    if (o.status === 'live') {
      const miss = [!n.district && 'district', !n.taluka && 'taluka', !n.area_sqm && 'area', !parse(n.photos, []).length && 'a photo', n.lat == null && 'map location'].filter(Boolean);
      if (miss.length) bad('Before publishing, add: ' + miss.join(', '));
      if (ch.owner?.status !== 'pass') bad('The owner check must pass before this land can go live');
      if (CHECKS.some(k => ch[k]?.status === 'fail')) bad('A check has failed. This land cannot go live');
    }
  }
  /* A live listing cannot keep running with a failed check. */
  else if (l.status === 'live' && o.checks && Object.values(parse(o.checks, {})).some(x => x.status === 'fail')) o.status = 'review';
  db.update('listings', l.id, { ...o, updated: now() });
  if (o.status === 'live') alerts = matchAlerts({ ...l, ...o });
  audit(u.name, o.status ? `Listing set to ${o.status}` : 'Edited listing', l.code); json(res, { ok: true, status: o.status || l.status, alerts });
});
on('PUT', '/api/desk/listings/:id/files', async (c, res) => {
  const u = staff(c), l = db.get('SELECT * FROM listings WHERE id=?', c.p.id) || bad('Not found', 404), access = oneOf(c.url.searchParams.get('access') || 'desk', ['public', 'nda', 'desk'], 'access');
  const id = await saveFile(c, { listing_id: l.id, access }, access === 'public');
  if (access === 'public') { const f = db.get('SELECT photos FROM listings WHERE id=?', l.id); db.update('listings', l.id, { photos: JSON.stringify([...parse(f.photos, []), '/media/' + id]) }); }
  audit(u.name, 'Added file', l.code); json(res, { id });
});
on('POST', '/api/desk/listings/:id/remove-photo', (c, res) => { const u = staff(c), l = db.get('SELECT * FROM listings WHERE id=?', c.p.id) || bad('Not found', 404), src = str(c.b.src); db.update('listings', l.id, { photos: JSON.stringify(parse(l.photos, []).filter(x => x !== src)) }); if (src.startsWith('/media/') && db.get('SELECT id FROM files WHERE id=? AND listing_id=?', src.slice(7), l.id)) removeFile(src.slice(7)); audit(u.name, 'Removed photo', l.code); json(res, { ok: true }); });
on('PATCH', '/api/desk/grants/:id', (c, res) => {
  const u = staff(c), g = db.get('SELECT * FROM grants WHERE id=?', c.p.id) || bad('Not found', 404), s = oneOf(c.b.status, ['approved', 'declined'], 'status');
  db.update('grants', g.id, { status: s, expires: s === 'approved' ? new Date(Date.now() + 30 * 864e5).toISOString() : null });
  event(g.lead_id, u.name, s === 'approved' ? 'NDA approved. Records are open for 30 days' : 'NDA request declined', 1); audit(u.name, `NDA ${s}`, g.signed_name); json(res, { ok: true });
});
on('PATCH', '/api/desk/partners/:id', (c, res) => { const u = staff(c), s = oneOf(c.b.status, ['approved', 'rejected', 'pending'], 'status'); db.update('partners', c.p.id, { status: s }); if (s === 'rejected') db.run("DELETE FROM sessions WHERE kind='partner' AND who=?", c.p.id); audit(u.name, `Partner ${s}`, c.p.id); json(res, { ok: true }); });
on('POST', '/api/desk/jobs', (c, res) => {
  const u = staff(c), v = db.get("SELECT * FROM partners WHERE id=? AND kind='vendor' AND status='approved'", num(c.b.partner_id)) || bad('Choose an approved vendor'), l = db.get('SELECT * FROM listings WHERE id=?', num(c.b.listing_id)) || bad('Choose a listing');
  db.insert('jobs', { partner_id: v.id, listing_id: l.id, task: need(c.b.task, 'Task', 120), note: str(c.b.note, 1000), due: str(c.b.due, 10), created: now() }); audit(u.name, 'Assigned job', l.code); json(res, { ok: true });
});
on('PATCH', '/api/desk/projects/:id', (c, res) => {
  const u = staff(c), p = db.get('SELECT * FROM projects WHERE id=?', c.p.id) || bad('Not found', 404), s = oneOf(c.b.status, ['live', 'pending', 'withdrawn'], 'status');
  if (s === 'live' && !p.rera && !p.sample) bad('Add the MahaRERA number before this project goes live');
  db.update('projects', p.id, { status: s, photo: p.photo || '/img/ghats.jpg' }); audit(u.name, `Project ${s}`, p.code); json(res, { ok: true });
});
on('POST', '/api/desk/market', (c, res) => {
  const u = staff(c), b = c.b, kind = oneOf(b.kind, ['sale', 'rr'], 'type');
  if (!/^\d{4}-\d\d-\d\d$/.test(b.date)) bad('Date is required');
  db.insert('market', { kind, district: need(b.district, 'District', 60), taluka: need(b.taluka, 'Taluka', 60), village: str(b.village, 60), date: b.date, area_sqm: num(b.area_sqm), rate: num(b.rate, 1) || bad('Rate is required'), source: need(b.source, 'Source', 160), created: now() });
  audit(u.name, 'Added market rate', b.taluka); json(res, { ok: true });
});
on('POST', '/api/desk/market/:id/delete', (c, res) => { const u = staff(c); db.run('DELETE FROM market WHERE id=?', c.p.id); audit(u.name, 'Deleted market rate', c.p.id); json(res, { ok: true }); });
on('PUT', '/api/desk/settings', (c, res) => {
  const u = admin(c), b = c.b, wa = str(b.whatsapp, 20).replace(/\D/g, ''); if (wa && (wa.length < 10 || wa.length > 15)) bad('Enter the WhatsApp number with country code, for example 91 98765 43210');
  const v = { whatsapp: wa.length === 10 ? '91' + wa : wa, phone: str(b.phone, 30), email: email(b.email), address: str(b.address, 300), rera: str(b.rera, 40), grievance: str(b.grievance, 120) };
  for (const [k, x] of Object.entries(v)) db.run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', k, x);
  audit(u.name, 'Changed settings'); json(res, { ok: true });
});
on('POST', '/api/desk/clear-samples', (c, res) => { const u = admin(c); if (c.b.confirm !== 'REMOVE') bad('Type REMOVE to confirm'); const n = clearSamples(db); audit(u.name, 'Removed sample data', n); json(res, { removed: n }); });
on('POST', '/api/desk/users', (c, res) => {
  const u = admin(c), b = c.b; if (String(b.password || '').length < 10) bad('Use a password of at least 10 characters');
  const e = email(b.email) || bad('Email is required'); if (db.get('SELECT id FROM users WHERE email=?', e)) bad('That email already has a login');
  db.insert('users', { name: need(b.name, 'Name', 80), email: e, role: oneOf(b.role, ['admin', 'agent'], 'role'), pass: hashPassword(b.password), created: now() }); audit(u.name, 'Added staff', e); json(res, { ok: true });
});
on('POST', '/api/desk/password', (c, res) => {
  const u = staff(c), full = db.get('SELECT pass FROM users WHERE id=?', u.id); limit('pw:' + u.id, 8, 15);
  if (!checkPassword(str(c.b.current, 200), full.pass)) bad('Current password is incorrect'); if (String(c.b.password || '').length < 10) bad('Use a password of at least 10 characters');
  db.update('users', u.id, { pass: hashPassword(c.b.password) }); db.run("DELETE FROM sessions WHERE kind='staff' AND who=?", u.id); audit(u.name, 'Changed password'); startSession(res, 'staff', u.id, { ok: true });
});
on('PATCH', '/api/desk/users/:id', (c, res) => { const u = admin(c); if (+c.p.id === u.id) bad('You cannot turn off your own login'); db.update('users', c.p.id, { active: c.b.active ? 1 : 0 }); db.run("DELETE FROM sessions WHERE kind='staff' AND who=?", c.p.id); audit(u.name, c.b.active ? 'Enabled staff' : 'Disabled staff', c.p.id); json(res, { ok: true }); });
on('GET', '/api/desk/files/:id', (c, res) => { const u = staff(c), f = db.get('SELECT * FROM files WHERE id=?', c.p.id) || bad('File not found', 404); audit(u.name, 'Opened file', f.name); sendFile(res, f, true); });
on('GET', '/api/desk/enquiries.csv', (c, res) => {
  const u = admin(c); audit(u.name, 'Exported enquiries');
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const rows = db.all('SELECT e.ref,e.kind,e.stage,e.name,e.phone,e.email,e.lang,e.message,l.code listing,p.firm partner,e.created,e.due,e.contacted FROM leads e LEFT JOIN listings l ON l.id=e.listing_id LEFT JOIN partners p ON p.id=e.partner_id ORDER BY e.id');
  const H = ['ref', 'kind', 'stage', 'name', 'phone', 'email', 'lang', 'message', 'listing', 'partner', 'created', 'due', 'contacted'];
  res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="resalewala-enquiries.csv"', 'Cache-Control': 'no-store' });
  res.end('\ufeff' + [H, ...rows.map(r => H.map(k => r[k]))].map(r => r.map(cell).join(',')).join('\r\n'));
});
on('GET', '/media/:id', (c, res) => sendFile(res, db.get("SELECT * FROM files WHERE id=? AND access='public'", c.p.id) || bad('Not found', 404)));
on('GET', '/healthz', (c, res) => { db.get('SELECT 1 x'); json(res, { ok: true }); });

/* ---------- pages ---------- */
const META = {
  '/': ['Resalewala: verified land in Maharashtra, direct from owners', 'Agricultural, NA, commercial and Konkan coastal land across Maharashtra. See every check and its date before you visit.'],
  '/land': ['Land for sale in Maharashtra and Konkan | Resalewala', 'Search land by district, budget, size and type on a map. Every listing shows six checks and their dates.'],
  '/farmhouse': ['Farmhouse and co-own planner | Resalewala', 'Work out land, building and shared costs for a farmhouse in Konkan or the Sahyadris.'],
  '/owners': ['Sell your land directly | Resalewala', 'List your land free. Your mobile number is never shown to the public.'],
  '/partners': ['Partners and vendors | Resalewala', 'Register clients, submit mandates and receive survey, legal and site work.'],
  '/developers': ['Plotted projects with MahaRERA details | Resalewala', 'Plotted and farmhouse projects across Maharashtra.'],
  '/tools': ['Land calculators: guntha, stamp duty, eligibility | Resalewala', 'Convert acres and guntha, estimate stamp duty and check whether you can buy farm land in Maharashtra.'],
  '/insights': ['Maharashtra land market facts | Resalewala', 'Published land price and infrastructure facts, with sources.'],
  '/nri': ['Buying land from overseas | Resalewala', 'How Indians living abroad can view and buy land in Maharashtra.'],
  '/login': ['Sign in | Resalewala', 'Open the sign-in page for your land seller, developer, vendor, landowner or Land Desk account.'],
  '/track': ['Track your request | Resalewala', 'See where your enquiry, visit or listing has reached.'],
  '/saved': ['Saved land | Resalewala', 'Compare the land you have saved.'], '/desk': ['Land Desk | Resalewala', 'Staff sign-in.'],
  '/privacy': ['Privacy | Resalewala', 'What we collect and how we use it.'], '/terms': ['Terms | Resalewala', 'Terms for using resalewala.com.']
};
const shell = readFileSync(join(PUB, 'index.html'), 'utf8');
function page(c, res) {
  const path = c.url.pathname.replace(/(.)\/$/, '$1'), origin = SITE || `http://${c.req.headers.host}`;
  let meta = META[path], image = '/img/bulk.jpg', status = 200, m;
  if ((m = path.match(/^\/(land|teaser)\/([\w-]+)$/))) {
    const l = liveListing(m[2]);
    if (l) { const p = publicListing(l); meta = [`${p.title}, ${p.taluka} | Resalewala`, `${(p.area_sqm / 4046.856).toFixed(2)} acres in ${p.taluka}, ${p.district}. See the checks and book a visit.`]; image = p.photos[0] || image; }
  }
  if (!meta) { meta = ['Page not found | Resalewala', '']; status = 404; }
  const hidden = /^\/(desk|saved|track|teaser)/.test(path) || status === 404;
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(shell.replace(/%(\w+)%/g, (_, k) => esc({ title: meta[0], desc: meta[1], url: origin + path, image: origin + image, robots: hidden ? 'noindex' : 'index,follow' }[k] ?? '')));
}
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob: https://tile.openstreetmap.org https://server.arcgisonline.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

export const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin'); res.setHeader('Content-Security-Policy', CSP); res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  if (SECURE) res.setHeader('Strict-Transport-Security', 'max-age=15552000');
  try {
    const url = new URL(req.url, 'http://x'), path = url.pathname, method = req.method === 'HEAD' ? 'GET' : req.method;
    const c = { req, url, ip: (env.TRUST_PROXY === '1' && req.headers['x-real-ip']) || req.socket.remoteAddress };
    if (method !== 'GET') { const o = req.headers.origin; if (o && new URL(o).host !== req.headers.host) bad('Request blocked', 403); }
    for (const [m, re, fn] of routes) {
      const hit = m === method && path.match(re); if (!hit) continue;
      c.p = hit.groups || {};
      if (method === 'POST' || method === 'PATCH' || (method === 'PUT' && !path.endsWith('/files'))) {
        if (!/^application\/json/.test(req.headers['content-type'] || '')) bad('Send JSON', 415);
        c.b = parse((await read(req, 1e5)).toString(), null); if (!c.b || typeof c.b !== 'object') bad('That request could not be read');
      }
      return await fn(c, res);
    }
    if (path.startsWith('/api/')) bad('Not found', 404);
    if (method !== 'GET') bad('Not allowed', 405);
    if (path === '/robots.txt') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end(`User-agent: *\nDisallow: /desk\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`); }
    if (path === '/sitemap.xml') { const u = ['/', '/land', '/farmhouse', '/owners', '/partners', '/developers', '/tools', '/insights', '/nri', ...db.all("SELECT code FROM listings WHERE status='live' AND sample=0").map(l => '/land/' + l.code)]; res.writeHead(200, { 'Content-Type': 'application/xml' }); return res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map(x => `<url><loc>${esc(SITE + x)}</loc></url>`).join('')}</urlset>`); }
    if (extname(path)) {
      const f = normalize(join(PUB, decodeURIComponent(path)));
      if (!f.startsWith(PUB + '/') || !existsSync(f) || !statSync(f).isFile()) bad('Not found', 404);
      res.writeHead(200, { 'Content-Type': (MIME[extname(f)] || 'application/octet-stream') + (/\.(js|css)$/.test(f) ? '; charset=utf-8' : ''), 'Content-Length': statSync(f).size, 'Cache-Control': /\/(img|vendor)\//.test(path) ? 'public, max-age=604800' : 'no-cache' });
      return req.method === 'HEAD' ? res.end() : createReadStream(f).pipe(res);
    }
    page(c, res);
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) json(res, { error: e.status ? e.message : 'Something went wrong. Please try again' }, e.status || (e instanceof URIError ? 400 : 500)); else res.end();
  }
});
const port = Number(env.PORT || 8790);
server.on('error', e => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.error(`Port ${port} is already in use. The portal may already be running: open http://localhost:${port}`);
  process.exit(1);
});
server.listen(port, () => console.log(`Resalewala portal running on port ${port}`));
