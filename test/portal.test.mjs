import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { strings } from './strings.mjs';
import { DICT } from '../public/js/i18n.js';
import { understand, filter, emi, loanFor, readKml } from '../public/js/data.js';
import { callbackDue } from '../lib/db.js';

const PORT = 8795, U = `http://localhost:${PORT}`, dir = mkdtempSync(join(tmpdir(), 'rw-'));
Object.assign(process.env, { PORT, DATA_DIR: dir, SITE_URL: U, ADMIN_EMAIL: 'admin@example.test', ADMIN_PASSWORD: 'local-test-pass', SEED_SAMPLE: '1', SAMPLE_PASSWORD: 'local-sample-pass', LEAD_WEBHOOK_URL: '' });
let server;
class Client {
  jar = '';
  async call(method, path, body, headers = {}) {
    const raw = body instanceof Uint8Array, r = await fetch(U + path, { method, headers: { ...(body && !raw ? { 'Content-Type': 'application/json' } : {}), cookie: this.jar, ...headers }, body: body && !raw ? JSON.stringify(body) : body });
    const c = r.headers.get('set-cookie'); if (c) this.jar = c.split(';')[0];
    const text = await r.text(); let data; try { data = JSON.parse(text); } catch { data = text; } return { status: r.status, data, headers: r.headers };
  }
}
const pub = new Client(), desk = new Client();
const person = (phone, x = {}) => ({ name: 'Test Buyer', phone, consent: true, lang: 'en', ...x });
before(async () => { ({ server } = await import('../server.js')); await new Promise(r => server.listening ? r() : server.once('listening', r)); });
after(() => { server.close(); server.closeAllConnections(); rmSync(dir, { recursive: true }); });

test('Hindi and Marathi cover every public string', () => { assert.deepEqual(strings().filter(s => !DICT[s] || DICT[s].some(x => !x)), []); });
test('search understands three languages', () => {
  const e = understand('2 acres near Alibag under 3 Cr'); assert.equal(e.max, 3e7); assert.equal(e.near, 8094); assert.equal(e.taluka, 'Alibag');
  const m = understand('अलिबागजवळ २ एकर ३ कोटी'); assert.equal(m.max, 3e7); assert.equal(m.taluka, 'Alibag');
  const h = understand('नासिक में 50 लाख तक खेत'); assert.equal(h.max, 5e6); assert.equal(h.district, 'Nashik'); assert.equal(h.type, 'agri');
});
test('EMI matches the standard formula', () => assert.equal(Math.round(emi(1e7, 9, 15)), 101427));
test('loan capacity and EMI agree with each other', () => { const L = loanFor(450000, 35000, 8.9, 15); assert.ok(Math.abs(emi(L, 8.9, 15) - 167500) < 1); });
test('KML boundaries give the right area', () => {
  const k = readKml('<kml><Polygon><outerBoundaryIs><LinearRing><coordinates>73,18.5,0 73.001,18.5,0 73.001,18.501,0 73,18.501,0 73,18.5,0</coordinates></LinearRing></outerBoundaryIs></Polygon></kml>');
  assert.equal(k.points.length, 4); assert.ok(Math.abs(k.sqm - 11725) < 25, String(k.sqm)); assert.equal(readKml('<kml/>'), null);
});
test('callback times follow working hours', () => {
  assert.equal(callbackDue(new Date('2026-12-22T06:00:00Z')), '2026-12-22T06:15:00.000Z');
  assert.equal(callbackDue(new Date('2026-12-22T16:00:00Z')), '2026-12-23T04:15:00.000Z');
  assert.equal(callbackDue(new Date('2026-12-26T16:00:00Z')), '2026-12-28T04:15:00.000Z');
  assert.equal(callbackDue(new Date('2026-12-22T01:00:00Z')), '2026-12-22T04:15:00.000Z');
});
test('public data never leaks owner, survey number or exact bulk place', async () => {
  const r = await pub.call('GET', '/api/listings'), s = JSON.stringify(r.data);
  assert.equal(r.data.length, 10); assert.ok(!/"gat"|owner_name|owner_phone|Zirad|Musalgaon/.test(s));
  assert.equal(filter(r.data, { type: 'bulk' }).length, 2);
  assert.ok(r.data.every(l => l.badge !== 'verified'), 'samples must not look verified');
  for (const p of ['/api/desk/data', '/api/desk/enquiries.csv', '/api/desk/files/x', '/api/partner/me', '/api/vault']) assert.ok([401, 403].includes((await pub.call('GET', p)).status), p);
  for (const p of ['/%2e%2e/.env', '/..%2f.env', '/js/..%2f..%2f.env', '/.env']) assert.notEqual((await pub.call('GET', p)).status, 200, p);
});
test('enquiry, tracking and desk updates join up', async () => {
  assert.equal((await pub.call('POST', '/api/leads', { kind: 'enquiry', ...person('12345') })).status, 400);
  assert.equal((await pub.call('POST', '/api/leads', { kind: 'enquiry', ...person('9812345678'), consent: false })).status, 400);
  const r = await pub.call('POST', '/api/leads', { kind: 'visit', listing: 'RW-1001', ...person('+91 98123 45678'), data: { date: '2027-01-05', slot: '11:00', mode: 'site' } }); assert.equal(r.status, 200);
  assert.equal((await pub.call('POST', '/api/track', { ref: r.data.ref, phone: '9812345679' })).status, 404);
  assert.equal((await desk.call('POST', '/api/desk/login', { email: 'admin@example.test', password: 'wrong-password' })).status, 401);
  assert.equal((await desk.call('POST', '/api/desk/login', { email: 'admin@example.test', password: 'local-test-pass' })).status, 200);
  const lead = (await desk.call('GET', '/api/desk/data')).data.leads.find(l => l.ref === r.data.ref); assert.ok(lead && !('upload' in lead));
  await desk.call('PATCH', '/api/desk/leads/' + lead.id, { stage: 'contacted', note: 'private note' });
  const t = await pub.call('POST', '/api/track', { ref: r.data.ref, phone: '09812345678' }); assert.equal(t.data.stage, 'contacted'); assert.ok(!JSON.stringify(t.data).includes('private note'));
});
test('landowner papers upload privately and bad files are refused', async () => {
  const r = await pub.call('POST', '/api/leads', { kind: 'sell', ...person('9811111111'), data: { district: 'Raigad' } }), h = { 'X-Upload': r.data.upload }, u = `/api/leads/${r.data.ref}/files?name=712.pdf`;
  assert.equal((await pub.call('PUT', u, Buffer.from('%PDF-1.4 test'), h)).status, 200);
  assert.equal((await pub.call('PUT', u, Buffer.from('<script>'), h)).status, 400);
  assert.equal((await pub.call('PUT', u, Buffer.from('%PDF-1.4'), { 'X-Upload': 'nope' })).status, 403);
  const f = (await desk.call('GET', '/api/desk/data')).data.leads.find(l => l.ref === r.data.ref).files[0];
  assert.equal((await pub.call('GET', '/media/' + f.id)).status, 404); assert.equal((await desk.call('GET', '/api/desk/files/' + f.id)).status, 200);
});
test('bulk records open only after NDA approval', async () => {
  const r = await pub.call('POST', '/api/nda', { listing: 'RW-B201', ...person('9822222222'), agree: true, signed: 'Test Buyer', text: 'nda' }), h = { 'X-Vault': r.data.token };
  assert.deepEqual((await pub.call('GET', '/api/vault', null, h)).data, { status: 'pending' });
  const g = (await desk.call('GET', '/api/desk/data')).data.grants[0]; await desk.call('PATCH', '/api/desk/grants/' + g.id, { status: 'approved' });
  const v = (await pub.call('GET', '/api/vault', null, h)).data; assert.equal(v.village, 'Zirad'); assert.ok(!('owner_name' in v));
  await desk.call('PATCH', '/api/desk/grants/' + g.id, { status: 'declined' }); assert.deepEqual((await pub.call('GET', '/api/vault', null, h)).data, { status: 'declined' });
});
test('publishing needs a passed owner check, and a failed check takes land down', async () => {
  const base = { title: 'Real land', type: 'na', district: 'Pune', taluka: 'Mulshi', area_sqm: 4047, price: 9e6, lat: 18.5, lng: 73.5 }, c = await desk.call('POST', '/api/desk/listings', base), url = '/api/desk/listings/' + c.data.id;
  const alert = await pub.call('POST', '/api/leads', { kind: 'alert', ...person('9833333333'), data: { district: 'Pune', max: '10000000' } });
  assert.match((await desk.call('PATCH', url, { status: 'live' })).data.error, /photo/);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]); assert.equal((await desk.call('PUT', url + '/files?access=public&name=a.png', png)).status, 200);
  assert.match((await desk.call('PATCH', url, { status: 'live' })).data.error, /owner check/);
  const pass = Object.fromEntries(['owner', 'title', 'court', 'zoning', 'environment', 'site'].map(k => [k, { status: 'pass' }]));
  assert.equal((await desk.call('PATCH', url, { status: 'live', checks: pass })).data.alerts, 1);
  assert.equal((await pub.call('GET', '/api/listings/' + c.data.code)).data.badge, 'verified'); assert.ok(alert.data.ref);
  assert.equal((await desk.call('PATCH', url, { checks: { ...pass, court: { status: 'fail' } } })).data.status, 'review'); assert.equal((await pub.call('GET', '/api/listings/' + c.data.code)).status, 404);
});
test('partners wait for approval, then client registration is protected', async () => {
  const a = new Client(), b = new Client(), reg = (p, x) => ({ kind: 'channel', name: 'A', firm: 'A Land', phone: p, rera: 'TEST-ONLY', password: 'local-test-pass', consent: true, ...x });
  assert.equal((await a.call('POST', '/api/partner/register', reg('9844444441'))).status, 200); await b.call('POST', '/api/partner/register', reg('9844444442', { firm: 'B Land' }));
  const client = { listing: 'RW-1007', name: 'Client', phone: '9855555555', consent: true };
  assert.equal((await a.call('POST', '/api/partner/clients', client)).status, 403);
  for (const p of (await desk.call('GET', '/api/desk/data')).data.partners.filter(p => p.status === 'pending')) await desk.call('PATCH', '/api/desk/partners/' + p.id, { status: 'approved' });
  assert.equal((await a.call('POST', '/api/partner/clients', client)).status, 200); assert.equal((await b.call('POST', '/api/partner/clients', client)).status, 409);
  assert.equal((await b.call('POST', '/api/partner/clients', { ...client, listing: 'RW-1001', phone: '9812345678' })).status, 409);
  await pub.call('POST', '/api/leads', { kind: 'enquiry', listing: 'RW-1007', ...person('9855555555') });
  assert.equal((await desk.call('GET', '/api/desk/data')).data.leads[0].partner, 'A Land');
  assert.equal((await a.call('PATCH', '/api/partner/jobs/1', { status: 'done' })).status, 403);
});
test('vendor accepts a job and sends a report', async () => {
  const v = new Client(); assert.equal((await v.call('POST', '/api/partner/login', { phone: '9000000002', password: 'local-sample-pass' })).status, 200);
  const j = (await v.call('GET', '/api/partner/me')).data.jobs[0]; await v.call('PATCH', '/api/partner/jobs/' + j.id, { status: 'accepted' });
  assert.equal((await v.call('PUT', `/api/partner/jobs/${j.id}/files?name=r.pdf`, Buffer.from('%PDF-1'))).status, 200); await v.call('PATCH', '/api/partner/jobs/' + j.id, { status: 'done', reply: 'Corners marked' });
  const d = (await desk.call('GET', '/api/desk/data')).data.jobs[0]; assert.equal(d.reply, 'Corners marked'); assert.equal(d.files.length, 1);
});
test('history, prices, boundary and market rates', async () => {
  const c = await desk.call('POST', '/api/desk/listings', { title: 'History land', type: 'agri', district: 'Pune', taluka: 'Mulshi', area_sqm: 1000 }), url = '/api/desk/listings/' + c.data.id;
  assert.match((await desk.call('PATCH', url, { rr_rate: 100 })).data.error, /source/); assert.match((await desk.call('PATCH', url, { video: 'https://evil.example/x' })).data.error, /YouTube/);
  await desk.call('PUT', url + '/files?access=public&name=a.png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 1]));
  assert.equal((await desk.call('PATCH', url, { status: 'live', lat: 18.5, lng: 73.5, measured_sqm: 980, rr_rate: 100, band_low: 150, band_high: 200, price_source: 'IGR', boundary: [[18.5123, 73.5], [18.501, 73.5], [18.501, 73.501]], history: [{ year: '2004', event: 'Sale deed', no: 'FF812', summary: 'Bought' }], checks: { owner: { status: 'pass' } } })).status, 200);
  const l = (await pub.call('GET', '/api/listings/' + c.data.code)).data; assert.equal(l.match, 98); assert.equal(l.history[0].event, 'Sale deed'); assert.ok(!/FF812|18\.5123|boundary/.test(JSON.stringify(l)));
  for (const [i, rate] of [100, 300, 200].entries()) assert.equal((await desk.call('POST', '/api/desk/market', { kind: 'sale', district: 'Pune', taluka: 'Mulshi', date: `2026-0${i + 1}-01`, rate, source: 'IGR 1' })).status, 200);
  assert.equal((await pub.call('GET', '/api/rates?district=Pune&taluka=Mulshi')).data.median, 200); assert.equal((await pub.call('POST', '/api/desk/market', { kind: 'sale' })).status, 401);
});
test('agents cannot use admin tools, and other sites cannot post', async () => {
  await desk.call('POST', '/api/desk/users', { name: 'Agent', email: 'agent@example.test', role: 'agent', password: 'local-test-pass' }); const g = new Client(); await g.call('POST', '/api/desk/login', { email: 'agent@example.test', password: 'local-test-pass' });
  assert.equal((await g.call('GET', '/api/desk/data')).status, 200); assert.equal((await g.call('GET', '/api/desk/enquiries.csv')).status, 403); assert.equal((await g.call('POST', '/api/desk/clear-samples', { confirm: 'REMOVE' })).status, 403);
  assert.equal((await desk.call('PUT', '/api/desk/settings', { phone: '1' }, { origin: 'https://evil.example' })).status, 403);
});
test('pages carry their own titles and unknown pages return 404', async () => {
  assert.match((await pub.call('GET', '/land/RW-1001')).data, /<title>Coconut and mango orchard near Mandwa, Alibag/); assert.equal((await pub.call('GET', '/nope')).status, 404); assert.ok(!(await pub.call('GET', '/sitemap.xml')).data.includes('RW-1001'));
});
test('removing samples keeps real enquiries', async () => {
  const r = await desk.call('POST', '/api/desk/clear-samples', { confirm: 'REMOVE' }); assert.equal(r.data.removed, 10);
  const d = (await desk.call('GET', '/api/desk/data')).data; assert.ok(d.leads.length > 3 && d.leads.every(l => !l.sample)); assert.ok((await pub.call('GET', '/api/listings')).data.every(l => !l.sample)); assert.ok(!JSON.stringify((await pub.call('GET', '/api/rates')).data).includes('Alibag'));
});
