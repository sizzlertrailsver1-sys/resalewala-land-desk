/* Every string shown on public pages. Used to prove the Hindi and Marathi dictionaries are complete. */
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8');
export function strings() {
  const out = new Set();
  for (const f of ['app.js', 'partner.js', 'core.js', 'data.js']) {
    const s = read(f).replace(/NDA = `[\s\S]*?`;/, '').replace(/pages\['\/(privacy|terms)'\][\s\S]*?<\/section>`;/g, '');
    for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
      const x = m[1];
      if (/^[A-Z{₹0-9].*[a-z]/.test(x) && !/[<>=\\$]|^\{\}|https?:|^M\d|^(X-|Content-|PUT|GET|POST|EN|Raigad|Escape)/.test(x) && x !== '2-digit' && !DIST.has(x)) out.add(x);
    }
    for (const m of s.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) out.add(m[1]);
  }
  ['acre', 'guntha', 'hectare', 'sqft', 'square metres'].forEach(x => out.add(x));
  return [...out];
}
const DIST = new Set(['Ratnagiri', 'Sindhudurg', 'Palghar', 'Thane', 'Pune', 'Nashik', 'Satara', 'Sangli', 'Kolhapur', 'Solapur', 'Ahilyanagar', 'Chhatrapati Sambhajinagar', 'Jalna', 'Latur', 'Nanded', 'Jalgaon', 'Dhule', 'Amravati', 'Akola', 'Nagpur', 'Alibag', 'Karjat', 'Murud', 'Dapoli', 'Vengurla', 'Dindori', 'Sinnar', 'Resalewala', 'Something', 'Through a channel partner', 'Imagery © Esri and its providers', '2-digit', 'Download failed', 'Anarock', 'JLL India']);
