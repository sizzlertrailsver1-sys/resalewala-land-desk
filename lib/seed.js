import { hashPassword, now, code, callbackDue } from './db.js';
const G = 101.17141, A = 4046.856;
const C = (...s) => { const k = ['owner', 'title', 'court', 'zoning', 'environment', 'site'], o = {}; k.forEach((x, i) => o[x] = { status: s[i], date: s[i] === 'pass' ? '2026-12-15' : '', note: '' }); return JSON.stringify(o); };
const P = 'pass', W = 'pending', R = 'review';
const L = [
  ['RW-1001', 'orchard', 'Coconut and mango orchard near Mandwa', 'मांडवा के पास नारियल और आम का बाग', 'मांडव्याजवळ नारळ आणि आंब्याची बाग', 'Raigad', 'Alibag', 'Chondhi', 18.752, 72.905, 2 * A, 21800000, 'orchard', '9 m tar road', 'Two wells and a borewell', 'Three-phase nearby', 'Class I occupancy', 'About 15 min to Mandwa jetty', C(P, P, P, P, P, P)],
  ['RW-1002', 'na', 'Corner NA plot in Awas', 'आवास में कोने का NA प्लॉट', 'आवासमधील कोपऱ्यावरील NA प्लॉट', 'Raigad', 'Alibag', 'Awas', 18.771, 72.862, 20 * G, 14500000, 'alibag', '6 m paved road', 'Village water line', 'Connection at plot', 'NA residential', 'About 20 min to Mandwa jetty', C(P, P, P, P, P, W)],
  ['RW-1003', 'coastal', 'Hillside land above Karde beach', 'कर्दे बीच के ऊपर पहाड़ी ज़मीन', 'कर्दे किनाऱ्यावरील डोंगर उतारावरची जमीन', 'Ratnagiri', 'Dapoli', 'Karde', 17.77, 73.13, 32 * G, 9600000, 'cover', '5 m village road', 'Open well', 'Pole within 80 m', 'Class I occupancy', 'About 25 min to Dapoli town', C(P, P, W, P, R, P)],
  ['RW-1004', 'agri', 'Vineyard land on the Dindori road', 'दिंडोरी रोड पर अंगूर बाग की ज़मीन', 'दिंडोरी रोडवरील द्राक्षबागेची जमीन', 'Nashik', 'Dindori', 'Mohadi', 20.17, 73.87, 5 * A, 32500000, 'vineyard', '12 m district road', 'Canal and farm pond', 'Farm connection', 'Class I occupancy', 'About 40 min to Nashik city', C(P, P, P, P, P, P)],
  ['RW-1005', 'commercial', 'Highway-front commercial land', 'हाइवे से लगी कमर्शियल ज़मीन', 'महामार्गालगतची व्यावसायिक जमीन', 'Chhatrapati Sambhajinagar', 'Gangapur', 'Waluj', 19.84, 75.23, 1.5 * A, 54000000, 'highway', '60 m highway frontage', 'Borewell', 'High-tension line 200 m away', 'NA commercial', 'About 25 min to the city', C(P, P, P, P, P, W)],
  ['RW-1006', 'agri', 'Sahyadri foothill farm near Karjat', 'कर्जत के पास सह्याद्री की तलहटी में खेत', 'कर्जतजवळ सह्याद्रीच्या पायथ्याची शेतजमीन', 'Raigad', 'Karjat', 'Kashele', 18.97, 73.4, 3 * A, 18900000, 'ghats', '6 m tar road', 'Stream and borewell', 'Pole at boundary', 'Class I occupancy', 'About 20 min to Karjat station', C(P, W, W, P, P, P)],
  ['RW-1007', 'coastal', 'Palm grove near Vengurla', 'वेंगुर्ला के पास नारियल का बाग', 'वेंगुर्ल्याजवळील माडाची बाग', 'Sindhudurg', 'Vengurla', 'Shiroda', 15.77, 73.68, 45 * G, 7800000, 'orchard', '4 m village road', 'Two wells', 'Connection at plot', 'Class I occupancy', 'About 25 min to Vengurla', C(P, P, P, P, P, P)],
  ['RW-1008', 'agri', 'Sugarcane land near Panhala', 'पन्हाला के पास गन्ने की ज़मीन', 'पन्हाळ्याजवळ उसाची जमीन', 'Kolhapur', 'Panhala', 'Kodoli', 16.87, 74.18, 4 * A, 16400000, 'vineyard', '9 m tar road', 'River lift irrigation', 'Farm connection', 'Class I occupancy', 'About 35 min to Kolhapur', C(P, P, P, P, P, P)],
  ['RW-B201', 'bulk', 'Coastal bulk land, Raigad', 'रायगढ़ में तटीय बल्क ज़मीन', 'रायगडमधील किनारपट्टीची बल्क जमीन', 'Raigad', 'Alibag', 'Zirad', 18.72, 72.93, 35 * A, 385000000, 'bulk', '12 m district road', 'Perennial stream', 'Three-phase nearby', 'Class I occupancy', 'About 25 min to Mandwa jetty', C(P, P, P, P, R, P)],
  ['RW-B202', 'bulk', 'Industrial and logistics land parcel', 'औद्योगिक और लॉजिस्टिक्स ज़मीन', 'औद्योगिक आणि लॉजिस्टिक्स जमीन', 'Nashik', 'Sinnar', 'Musalgaon', 19.85, 73.98, 80 * A, 720000000, 'highway', '45 m highway frontage', 'MIDC line nearby', 'Substation 2 km away', 'Mixed, conversion in progress', 'About 35 min to Nashik city', C(P, W, P, P, P, P)]
];

export function seed(db, env) {
  if (!db.get('SELECT id FROM users LIMIT 1') && env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    if (env.ADMIN_PASSWORD.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters');
    db.insert('users', { name: 'Land Desk admin', email: env.ADMIN_EMAIL.toLowerCase(), role: 'admin', pass: hashPassword(env.ADMIN_PASSWORD), created: now() });
  }
  if (env.SEED_SAMPLE !== '1') return;
  if (db.get("SELECT key FROM settings WHERE key='seeded'")) {
    if (env.SAMPLE_PASSWORD && env.SAMPLE_PASSWORD.length >= 10) {
      db.run('UPDATE partners SET pass=? WHERE sample=1 AND pass IS NULL', hashPassword(env.SAMPLE_PASSWORD));
    }
    return;
  }
  db.tx(() => {
    const ids = {};
    for (const [c, type, title, title_hi, title_mr, district, taluka, village, lat, lng, area_sqm, price, img, road, water, power, tenure, travel, checks] of L)
      ids[c] = db.insert('listings', { code: c, status: 'live', sample: 1, type: type === 'bulk' ? 'coastal' : type === 'orchard' ? 'agri' : type, bulk: type === 'bulk' ? 1 : 0, title, title_hi, title_mr, about: 'Sample listing that shows how verified land will appear. Replace it with a real parcel from the Land Desk.', district, taluka, village, lat, lng, area_sqm: Math.round(area_sqm), price, road, water, power, tenure, travel, gat: 'Sample Gat 000', owner_name: 'Sample owner', checks, photos: JSON.stringify([`/img/${img}.jpg`, '/img/survey.jpg', '/img/records.jpg']), created: now(), updated: now() });
    const hist = JSON.stringify([{ year: '2004', event: 'Sale deed', no: 'Sample', summary: 'Land bought through a registered deed.' }, { year: '2011', event: 'Heirs added', no: 'Sample', summary: 'Names of all legal heirs recorded.' }, { year: '2017', event: 'Bank loan closed', no: 'Sample', summary: 'Crop loan entry removed after repayment.' }, { year: '2021', event: 'Government measurement', no: 'Sample', summary: 'Boundary stones placed after an official survey.' }]);
    for (const [c, match, rr, lo, hi, a] of [['RW-1001', .992, 142, 250, 350, 5], ['RW-1002', .994, 310, 600, 760, 5], ['RW-1007', .985, 90, 150, 210, 5], ['RW-B201', .987, 135, 230, 320, 5]]) { const l = db.get('SELECT area_sqm FROM listings WHERE id=?', ids[c]); db.update('listings', ids[c], { measured_sqm: Math.round(l.area_sqm * match), rr_rate: rr, band_low: lo, band_high: hi, price_source: 'Sample figures, not market data', history: hist }); }
    for (const [village, date, g, rate] of [['Chondhi', '2026-11-12', 18, 312], ['Chondhi', '2026-09-03', 25, 288], ['Zirad', '2026-08-19', 32, 265], ['Awas', '2026-06-22', 14, 342], ['Sasawane', '2026-05-08', 20, 296]]) db.insert('market', { kind: 'sale', district: 'Raigad', taluka: 'Alibag', village, date, area_sqm: g * G, rate, source: 'Sample', sample: 1, created: now() });
    db.insert('market', { kind: 'rr', district: 'Raigad', taluka: 'Alibag', village: '', date: '2026-04-01', rate: 142, source: 'Sample', sample: 1, created: now() });
    ids['RW-B202'] && db.update('listings', ids['RW-B202'], { type: 'commercial' });
    const pw = env.SAMPLE_PASSWORD && env.SAMPLE_PASSWORD.length >= 10 ? hashPassword(env.SAMPLE_PASSWORD) : null;
    const mk = (kind, name, firm, phone, service) => db.insert('partners', { kind, name, firm, phone, service, area: 'Raigad', email: '', status: 'approved', sample: 1, pass: pw, created: now() });
    const ch = mk('channel', 'Sample channel partner', 'Sample Land Advisors', '9000000001', '');
    const ve = mk('vendor', 'Sample surveyor', 'Sample Survey Services', '9000000002', 'survey');
    const dv = mk('developer', 'Sample developer', 'Sample Estates', '9000000003', '');
    for (const [i, name, district, taluka, price_from, pf, pt, tot, left, photo] of [[1, 'Sample plotted estate, Alibag', 'Raigad', 'Alibag', 6800000, 10, 22, 28, 9, 'estate'], [2, 'Sample ridge plots, Dapoli', 'Ratnagiri', 'Dapoli', 3400000, 8, 18, 42, 18, 'alibag'], [3, 'Sample river plots, Karjat', 'Raigad', 'Karjat', 5200000, 11, 30, 34, 12, 'ghats']])
      db.insert('projects', { code: 'PR-10' + i, status: 'live', sample: 1, partner_id: dv, name, developer: 'Sample Estates', district, taluka, about: 'Sample project that shows how an approved estate will appear.', price_from, plot_from: pf, plot_to: pt, plots_total: tot, plots_left: left, rera: '', na_order: '', photo: `/img/${photo}.jpg`, created: now() });
    const lead = (kind, name, n, lang, message, lc, stage, ago, data = {}, partner_id = null) => {
      const at = new Date(Date.now() - ago * 6e4);
      const id = db.insert('leads', { ref: code(), kind, name, phone: '90000001' + n, email: '', lang, message, data: JSON.stringify(data), listing_id: lc ? ids[lc] : null, partner_id, stage, sample: 1, created: at.toISOString(), due: callbackDue(at), contacted: stage === 'new' ? null : at.toISOString() });
      db.insert('events', { lead_id: id, at: at.toISOString(), by: 'Website', text: 'Request received', public: 1 });
      return id;
    };
    lead('enquiry', 'Sample family buyer', '01', 'mr', 'Looking for orchard land for a weekend home.', 'RW-1001', 'new', 4);
    lead('visit', 'Sample NRI buyer', '02', 'en', 'Prefer a video tour first.', 'RW-1007', 'visit', 2900, { date: '2027-01-09', slot: '11:00', mode: 'video' });
    lead('sell', 'Sample landowner', '03', 'mr', '3 acres with a well, want to sell directly.', null, 'documents', 1500, { district: 'Ratnagiri', taluka: 'Dapoli', village: 'Ladghar', area: '3 acre' });
    lead('enquiry', 'Sample builder', '04', 'hi', 'Plotted development, need clear access road.', 'RW-B201', 'negotiation', 8200);
    db.insert('jobs', { partner_id: ve, listing_id: ids['RW-1002'], task: 'Boundary survey', note: 'Mark corners and share the KML file.', due: '2027-01-08', created: now() });
    db.insert('clients', { partner_id: ch, name: 'Sample client', phone: '9000000110', listing_id: ids['RW-1001'], created: now(), expires: new Date(Date.now() + 90 * 864e5).toISOString() });
    db.insert('settings', { key: 'seeded', value: now() });
  });
}

export function clearSamples(db) {
  return db.tx(() => {
    const n = db.get('SELECT count(*) n FROM listings WHERE sample=1').n;
    for (const s of ['DELETE FROM market WHERE sample=1', 'DELETE FROM leads WHERE sample=1', 'UPDATE leads SET partner_id=NULL WHERE partner_id IN (SELECT id FROM partners WHERE sample=1)', 'UPDATE listings SET partner_id=NULL WHERE partner_id IN (SELECT id FROM partners WHERE sample=1)', 'UPDATE projects SET partner_id=NULL WHERE sample=0 AND partner_id IN (SELECT id FROM partners WHERE sample=1)', 'DELETE FROM projects WHERE sample=1', 'DELETE FROM listings WHERE sample=1', "DELETE FROM sessions WHERE kind='partner' AND who IN (SELECT id FROM partners WHERE sample=1)", 'DELETE FROM partners WHERE sample=1']) db.run(s);
    return n;
  });
}
