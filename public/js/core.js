import { DICT } from './i18n.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rw_' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rw_' + k, JSON.stringify(v)); } catch {} } };
export const S = { lang: store.get('lang', 'en'), cfg: {}, unit: store.get('unit', 'acre') };

/* html`` escapes every value unless it is itself html`` or an array of html``. */
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const e1 = v => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(e1).join('') : v == null || v === false ? '' : String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const html = (s, ...v) => new Safe(s.reduce((a, x, i) => a + x + (i < v.length ? e1(v[i]) : ''), ''));
export const t = (s, vars) => { let o = S.lang === 'en' ? (s === 'sqft' ? 'sq ft' : s) : DICT[s]?.[S.lang === 'hi' ? 0 : 1] || s; if (vars) for (const k in vars) o = o.replaceAll(`{${k}}`, vars[k]); return o; };

export async function api(method, url, body, headers = {}) {
  let r;
  try { r = await fetch(url, { method, headers: { ...(body && !(body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body && !(body instanceof Blob) ? JSON.stringify(body) : body }); }
  catch { throw new Error(t('No connection. Please check your internet and try again')); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(t(d.error || 'Something went wrong. Please try again')), { status: r.status });
  return d;
}
export const loc = () => ({ en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' })[S.lang];
export const n0 = n => Math.round(n).toLocaleString('en-IN');
export const money = r => r == null || r === '' ? t('Price on request') : r >= 1e7 ? `₹${+(r / 1e7).toFixed(2)} ${t('Cr')}` : r >= 1e5 ? `₹${+(r / 1e5).toFixed(1)} ${t('lakh')}` : '₹' + n0(r);
export const UNITS = { acre: 4046.856, guntha: 101.17141, hectare: 10000, sqft: 0.092903 };
export const area = (sqm, u = S.unit) => { const v = sqm / UNITS[u]; return `${u === 'sqft' ? n0(v) : +v.toFixed(2)} ${t(u)}`; };
export const date = (d, time) => d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleString(loc(), { day: 'numeric', month: 'short', year: 'numeric', ...(time ? { hour: 'numeric', minute: '2-digit' } : {}) }) : '';
export const title = l => (S.lang !== 'en' && l['title_' + S.lang]) || l.title;
export const toast = m => { const el = $('#toast'); el.textContent = m; clearTimeout(toast.t); toast.t = setTimeout(() => el.textContent = '', 4500); };
export const opts = (list, sel, blank) => html`${blank != null && html`<option value="">${blank}</option>`}${list.map(x => { const [v, l] = Array.isArray(x) ? x : [x, t(x)]; return html`<option value="${v}" ${String(v) === String(sel ?? '') ? new Safe('selected') : ''}>${l}</option>`; })}`;

export function modal(head, body) { const d = $('#dlg'); d.innerHTML = html`<div class="dl"><h2 id="dlg-h">${head}</h2><button class="x" data-act="close" aria-label="${t('Close')}">×</button><div class="stack" style="margin-top:16px">${body}</div></div>`; if (!d.open) d.showModal(); d.scrollTop = 0; }
export const closeModal = () => $('#dlg').open && $('#dlg').close();
export const formData = f => { const o = {}; for (const el of f.elements) { if (!el.name || el.type === 'file') continue; if (el.type === 'checkbox') o[el.name] = el.checked; else if (el.type !== 'radio' || el.checked) o[el.name] = el.value.trim(); } return o; };
/* Actions and forms are matched by data-act and data-form, so no inline scripts are needed. */
export const acts = {}, forms = {};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && acts[b.dataset.act]) { if (b.tagName === 'A') e.preventDefault(); Promise.resolve(acts[b.dataset.act](b, e)).catch(x => toast(x.message)); } });
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  const b = f.querySelector('[type=submit]'), er = f.querySelector('.err'); if (b.disabled) return; if (er) er.textContent = ''; b.disabled = true;
  try { await forms[f.dataset.form](formData(f), f); } catch (x) { if (er) { er.textContent = x.message; er.scrollIntoView({ block: 'nearest' }); } else toast(x.message); } finally { b.disabled = false; }
});
export async function download(url, name, headers) { const r = await fetch(url, { headers }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Download failed'); const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
export const uploadAll = async (files, url, headers) => { for (const f of files) { if (f.size > 12 * 1048576) throw new Error(t('That file is too large. The limit is 12 MB')); await api('PUT', url + (url.includes('?') ? '&' : '?') + 'name=' + encodeURIComponent(f.name), f, headers); } };

let lf; export const leaflet = () => lf ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/vendor/leaflet.js'; s.onload = () => ok(window.L); s.onerror = no; document.head.append(s); });
export async function drawMap(el, list, one) {
  const L = await leaflet(); if (!el.isConnected) return; if (el._map) el._map.remove(); const m = L.map(el, { scrollWheelZoom: !!list.length && !one }); el._map = m;
  const road = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap contributors' }), sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18, attribution: 'Imagery © Esri and its providers' });
  (one ? sat : road).addTo(m); L.control.layers({ [t('Map')]: road, [t('Satellite')]: sat }).addTo(m);
  const pts = list.filter(l => l.lat != null);
  for (const l of pts) {
    if (l.bulk && l.approx !== false) L.circle([l.lat, l.lng], { radius: 6000, color: '#8a5c00', fillColor: '#e3a21a', fillOpacity: .22 }).addTo(m);
    const mk = L.marker([l.lat, l.lng], { title: title(l), icon: L.divIcon({ className: '', html: `<div class="pin ${l.bulk ? 'b' : ''}">${e1(money(l.price))}</div>`, iconSize: [0, 0] }) }).addTo(m);
    if (!one) mk.on('click', () => window.dispatchEvent(new CustomEvent('go', { detail: '/land/' + l.code })));
  }
  if (one && pts[0]?.boundary?.length > 2) { m.fitBounds(L.polygon(pts[0].boundary, { color: '#e3a21a', weight: 3 }).addTo(m).getBounds(), { padding: [30, 30] }); return m; }
  if (one && pts[0]) m.setView([pts[0].lat, pts[0].lng], pts[0].bulk ? 11 : 14); else if (pts.length) m.fitBounds(pts.map(l => [l.lat, l.lng]), { padding: [44, 44], maxZoom: 12 }); else m.setView([18.6, 74.6], 7);
  return m;
}
