export const TYPES = [['agri', 'Agricultural'], ['na', 'NA plot'], ['commercial', 'Commercial'], ['coastal', 'Konkan coast'], ['eco', 'Eco and forest-tagged']];
export const CHECKS = {
  owner: ['Owner matches the 7/12', 'We compare the seller’s identity with the current 7/12 record.'],
  title: ['30-year title history', 'We read old mutation entries for gaps, heirs and unpaid loans.'],
  court: ['Court cases', 'We search court records for disputes on the land and its owners.'],
  zoning: ['Zoning and NA status', 'We check the development or regional plan and what may be built.'],
  environment: ['CRZ and forest limits', 'We check coastal rules, eco-sensitive zones and forest records.'],
  site: ['Site and boundary visit', 'Our team walks the boundary and compares it with the record.']
};
/* Starting points for the planner, carried over from the first Resalewala prototype. Confirm with a builder. */
export const HOUSES = [['Verandah home, 2 bedrooms', 1450, 3600, 9], ['Courtyard villa, 3 bedrooms', 2200, 3750, 12], ['Estate bungalow, 4 bedrooms', 3100, 3950, 15]];
export const DISTRICTS = ['Raigad', 'Ratnagiri', 'Sindhudurg', 'Palghar', 'Thane', 'Pune', 'Nashik', 'Satara', 'Sangli', 'Kolhapur', 'Solapur', 'Ahilyanagar', 'Chhatrapati Sambhajinagar', 'Jalna', 'Latur', 'Nanded', 'Jalgaon', 'Dhule', 'Amravati', 'Akola', 'Nagpur'];
export const SERVICES = [['survey', 'Survey and boundary marking'], ['legal', 'Title search and legal'], ['drone', 'Drone and photography'], ['architect', 'Architecture'], ['construction', 'Farmhouse construction'], ['loan', 'Loans and finance'], ['other', 'Other site services']];
/* name in English, then other spellings people type: [district, taluka or '', words] */
const PLACES = [['Raigad', 'Alibag', 'alibag alibaug अलिबाग अलीबाग mandwa मांडवा awas आवास kashid काशीद'], ['Raigad', 'Karjat', 'karjat कर्जत'], ['Raigad', 'Murud', 'murud मुरुड'], ['Raigad', '', 'raigad रायगड रायगढ़'], ['Ratnagiri', 'Dapoli', 'dapoli दापोली karde'], ['Ratnagiri', '', 'ratnagiri रत्नागिरी ganpatipule गणपतीपुळे'], ['Sindhudurg', 'Vengurla', 'vengurla वेंगुर्ला वेंगुर्ले'], ['Sindhudurg', '', 'sindhudurg सिंधुदुर्ग malvan मालवण'], ['Nashik', 'Dindori', 'dindori दिंडोरी'], ['Nashik', 'Sinnar', 'sinnar सिन्नर'], ['Nashik', '', 'nashik nasik नाशिक नासिक'], ['Kolhapur', '', 'kolhapur कोल्हापूर कोल्हापुर panhala पन्हाळा'], ['Chhatrapati Sambhajinagar', '', 'sambhajinagar aurangabad संभाजीनगर औरंगाबाद'], ['Pune', '', 'pune पुणे'], ['Palghar', '', 'palghar पालघर'], ['Satara', '', 'satara सातारा'], ['Sangli', '', 'sangli सांगली'], ['Nagpur', '', 'nagpur नागपूर नागपुर'], ['Thane', '', 'thane ठाणे'], ['Solapur', '', 'solapur सोलापूर सोलापुर'], ['Ahilyanagar', '', 'ahilyanagar ahmednagar अहिल्यानगर अहमदनगर']];
/* Turns "2 acres near Alibag under 2 Cr" (or Hindi/Marathi) into filters. */
export function understand(text) {
  const s = ' ' + text.toLowerCase().replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)).replace(/(\d),(?=\d)/g, '$1') + ' ', f = {};
  const N = '(\\d+(?:\\.\\d+)?)\\s*';
  let m = s.match(new RegExp(N + '(crore|cr\\b|करोड़|करोड|कोटी)')); if (m) f.max = Math.round(m[1] * 1e7);
  else if ((m = s.match(new RegExp(N + '(lakhs?|lacs?|l\\b|लाख)')))) f.max = Math.round(m[1] * 1e5);
  if (f.max && /above|more than|over |पेक्षा जास्त|से ज़?्?यादा|वर /.test(s)) { f.min = f.max; delete f.max; }
  for (const [re, k] of [['(acres?|ac\\b|एकर|एकड़|एकड)', 4046.856], ['(gunthas?|गुंठा|गुंठे)', 101.17141], ['(hectares?|हेक्टर|हेक्टेयर)', 10000]]) if ((m = s.match(new RegExp(N + re)))) { f.near = Math.round(m[1] * k); break; }
  const words = s.split(/[\s,।.]+/).filter(Boolean);
  for (const [d, tk, w] of PLACES) if (w.split(' ').some(x => words.some(y => y === x || (x.length > 4 && y.startsWith(x.slice(0, -1)))))) { f.district = d; if (tk) f.taluka = tk; break; }
  if (/bulk|township|बल्क/.test(s)) f.type = 'bulk'; else if (/\bna\b|एनए|villa|plot|प्लॉट/.test(s)) f.type = 'na'; else if (/commercial|industrial|warehouse|व्यावसायिक|कमर्शियल/.test(s)) f.type = 'commercial'; else if (/coast|beach|sea|konkan|कोकण|कोंकण|समुद्र/.test(s)) f.type = 'coastal'; else if (/agri|farm(?!house)|orchard|शेत|खेत|बाग/.test(s)) f.type = 'agri';
  return f;
}
export function filter(list, f) {
  return list.filter(l => (!f.type || (f.type === 'bulk' ? l.bulk : l.type === f.type || (f.type === 'coastal' && ['Raigad', 'Ratnagiri', 'Sindhudurg', 'Palghar'].includes(l.district) && l.type !== 'commercial'))) && (!f.district || l.district === f.district) && (!f.taluka || l.taluka === f.taluka) && (!f.max || (l.price && l.price <= +f.max)) && (!f.min || l.price >= +f.min) && (!f.near || (l.area_sqm >= f.near * .5 && l.area_sqm <= f.near * 2)) && (!f.minArea || l.area_sqm >= +f.minArea) && (!f.video || l.video) && (!f.verified || l.checks.every(c => c.status === 'pass')));
}
export const NDA = `This is a confidentiality agreement between you and Resalewala.
1. The exact location, survey number, documents and owner details we show you are confidential.
2. You will use them only to decide whether to buy this land.
3. You will not share them with anyone except your own lawyer, lender or co-buyer, who must also keep them private.
4. You will contact the owner about this land only through Resalewala for 12 months from today.
5. Access ends after 30 days. We record each time the records are opened.
6. This agreement follows the laws of India and the courts of Mumbai.`;
/* Banks often cap all EMIs near 45% of income. */
export function loanFor(income, emis, rate, years) { const room = Math.max(0, income * .45 - emis), r = rate / 1200, n = years * 12; return r ? room * (1 - (1 + r) ** -n) / r : room * n; }
export function emi(p, rate, years) { const r = rate / 1200, n = years * 12; return r ? p * r * (1 + r) ** n / ((1 + r) ** n - 1) : p / n; }
/* Reads the first polygon in a KML file and works out its area in square metres. */
export function readKml(xml) {
  const m = xml.match(/<Polygon[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/); if (!m) return null;
  const points = m[1].trim().split(/\s+/).map(c => c.split(',').map(Number)).filter(c => c.length >= 2 && c.every(Number.isFinite)).map(([lng, lat]) => [lat, lng]);
  if (points.length > 1 && points[0].join() === points.at(-1).join()) points.pop(); if (points.length < 3) return null;
  const lat = points.reduce((a, p) => a + p[0], 0) / points.length, lng = points.reduce((a, p) => a + p[1], 0) / points.length, R = 6371008.8, rad = Math.PI / 180;
  const xy = points.map(p => [(p[1] - lng) * rad * R * Math.cos(lat * rad), (p[0] - lat) * rad * R]);
  return { points, lat, lng, sqm: Math.abs(xy.reduce((a, [x, y], i) => { const [u, v] = xy[(i + 1) % xy.length]; return a + x * v - u * y; }, 0)) / 2 };
}
