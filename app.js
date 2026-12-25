/* Fittrack – Trainings-App (installierbare Web-App, offline).
   Alle Daten bleiben lokal auf dem Gerät (IndexedDB). */
'use strict';
{
const { GROUPS, EQUIP, EX, DEV, SAMPLE, PHOTO } = window.SB_DATA;
const VERSION = '3.4.4';
const DAY = 864e5;

/* ---------- Hilfsfunktionen ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const num = s => { if (s == null) return null; s = String(s).trim().replace(',', '.').replace(/[^\d.]/g, ''); if (s === '') return null; const n = parseFloat(s); return isFinite(n) ? n : null; };
const r2 = n => Math.round(n * 100) / 100;
const fmtN = (n, d = 2) => n == null || isNaN(n) ? '–' : (+n).toLocaleString('de-CH', { maximumFractionDigits: d });
const plS = (n, adj = '') => n + ' ' + (adj ? adj + (n === 1 ? 'r ' : ' ') : '') + (n === 1 ? 'Satz' : 'Sätze');
const fmtW = w => w > 0 ? fmtN(w) + ' kg' : 'KG';
const pad = n => String(n).padStart(2, '0');
const fmtClock = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
const fmtDur = ms => { const m = Math.round(ms / 60000); if (m < 60) return m + ' min'; return Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : ''); };
const fmtHM = ms => { const m = Math.round(ms / 60000); return Math.floor(m / 60) + ':' + pad(m % 60) + ' h'; };
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const fmtDate = (t, y = true) => { const d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + (y ? d.getFullYear() : ''); };
const fmtDay = t => WD[new Date(t).getDay()] + ', ' + fmtDate(t);
const fmtTime = t => { const d = new Date(t); return d.getHours() + ':' + pad(d.getMinutes()); };
const isoDay = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const dayStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const parseDay = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : null; };
const ICO = {
  train: '<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  hist: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  dash: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  lib: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  more: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="m9 6 6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', min: '<path d="m6 9 6 6 6-6"/>',
  swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="m9 5 7 7-7 7"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  sport: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 3.5v4M16 10.4l4-1.3M14.5 15.1l2.4 3.4M9.5 15.1l-2.4 3.4M8 10.4 4 9.1"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  home: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  db: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  rep: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>', life: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>'
};
const ico = (n, c = 'ico') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;

/* ---------- Speicher (IndexedDB, Fallback localStorage) ---------- */
const KV = {
  db: null,
  async open() {
    try {
      this.db = await new Promise((res, rej) => {
        const q = indexedDB.open('satzbuch', 1);
        q.onupgradeneeded = () => q.result.createObjectStore('kv');
        q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
      });
    } catch (e) { this.db = null; }
  },
  get(k) {
    if (!this.db) { try { const v = localStorage.getItem('sb:' + k); return Promise.resolve(v ? JSON.parse(v) : undefined); } catch (e) { return Promise.resolve(undefined); } }
    return new Promise((res, rej) => { const q = this.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  },
  set(k, v) {
    if (!this.db) { try { localStorage.setItem('sb:' + k, JSON.stringify(v)); } catch (e) { } return Promise.resolve(); }
    return new Promise((res, rej) => { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
  },
  del(k) {
    if (!this.db) { try { localStorage.removeItem('sb:' + k); } catch (e) { } return Promise.resolve(); }
    return new Promise(res => { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = () => res(); t.onerror = () => res(); });
  }
};

/* ---------- Datenmodell ---------- */
let D = null; // persistente Daten
const U = { mode: 'gym', tab: 'training', stack: [], lib: { q: '', g: '', e: '' }, dash: { p: '1m', from: '', to: '', sel: 'all', rate: 'w' }, photos: {}, charts: {}, sheet: null, workOpen: false, exKey: {} };

function samplePlans() {
  return SAMPLE.plans.map(pl => ({ id: uid(), name: pl.name, days: pl.days.map(d => ({ id: uid(), name: d.name, items: d.items.map(i => ({ id: uid(), ...i })) })) }));
}
function fresh() {
  return { v: 1, created: Date.now(), settings: { hyp: 20, step: { ma: 2.5, kz: 1.25, kh: 1, lh: 2.5, kg: 1 }, weekGoal: 4, sound: true, theme: 'auto', plates: { bar: 20, have: [25, 20, 15, 10, 5, 2.5, 1.25] }, sportPush: { comps: [], lead: 30 }, review: true }, exo: {}, setup: {}, cex: [], devo: {}, cdev: [], plans: samplePlans(), planV: SAMPLE.planV, sessions: [], weights: [], active: null, lastExport: null, life: lifeFresh() };
}
function migrate(d) {
  const pv = (d && d.planV) || 1;
  const f = fresh();
  d = Object.assign({}, f, d || {});
  d.settings = Object.assign({}, f.settings, d.settings || {});
  d.settings.step = Object.assign({}, f.settings.step, d.settings.step || {});
  d.settings.plates = Object.assign({}, f.settings.plates, d.settings.plates || {});
  d.settings.sportPush = Object.assign({}, f.settings.sportPush, d.settings.sportPush || {});
  for (const k of ['exo', 'devo', 'setup']) d[k] = d[k] || {};
  for (const k of ['cex', 'cdev', 'plans', 'sessions', 'weights']) d[k] = Array.isArray(d[k]) ? d[k] : [];
  d.sessions.sort((a, b) => a.start - b.start);
  { const lf = lifeFresh(), L = Object.assign(lf, d.life || {}); L.plan = Object.assign(lifeFresh().plan, L.plan || {}); for (const k of ['done', 'skip']) if (!L[k] || typeof L[k] !== 'object') L[k] = {}; L.tasks = Array.isArray(L.tasks) ? L.tasks.filter(t => t && t.id && t.title) : []; d.life = L; }
  // Einmalig: alte Beispielpläne entfernen (Verlauf bleibt unverändert)
  if (pv < 2) d.plans = d.plans.filter(p => p.name !== 'Beispielplan');
  else {
    const mine = d.plans.filter(p => p.name === SAMPLE.oldName).flatMap(p => p.days).flatMap(day => day.items);
    if (pv < 3) // v3: Seitheben und Bizepscurl an den Gym80-Maschinen
      for (const it of mine) {
        if (it.exId === 'seitheben_kz_einarmig') { it.exId = 'seitheben_ma'; it.varId = 'g80_seitheben'; }
        else if (it.exId === 'bizeps_ma' && it.varId === 'std') it.varId = 'g80_armcurl';
      }
    if (pv < 4) { // v4: mehr Volumen für Schulterbreite und Beine
      const sets = { seitheben_ma: 4, beinpresse: 4, beinstrecker: 3, beinbeuger_sitz: 3 };
      for (const it of mine) if (sets[it.exId] && (it.sets || 0) < sets[it.exId]) it.sets = sets[it.exId];
    }
  }
  if (pv < 5) { // v5: Push/Pull (4× pro Woche) ersetzt den Ganzkörperplan; alle Trainingsdaten bleiben
    d.plans = d.plans.filter(p => p.name !== SAMPLE.oldName);
    if (!d.plans.some(p => SAMPLE.plans.some(x => x.name === p.name))) d.plans.push(...samplePlans());
    if ((d.settings.weekGoal || 3) === 3) d.settings.weekGoal = 4;
  }
  if (pv < 6) { // v6: je eine Übung mehr (Butterfly, Trizeps-Seil, Arm Curl, Seitheben Gym80); eigene Änderungen am Plan bleiben
    for (const pl of SAMPLE.plans) for (const sd of pl.days) {
      const day = d.plans.filter(p => p.name === pl.name).flatMap(p => p.days).find(x => x.name === sd.name);
      if (!day) continue;
      const add = sd.items[sd.items.length - 1];
      if (!day.items.some(i => i.exId === add.exId && i.varId === add.varId)) day.items.push({ id: uid(), ...add });
    }
  }
  if (pv >= 5 && pv < 7 && SAMPLE.series) { // v7: Trainings für 20 Wochen in Life eintragen (Mo/Di/Do 18:00, Sa 10:00)
    const S = SAMPLE.series, L = d.life, today = isoDay(Date.now()), end = addDays(S.from, S.weeks * 7 - 1);
    L.tasks = L.tasks.filter(t => !(t.gym && t.kind === 'once' && t.date >= today && t.date <= end)); // ältere Planungen (Ganzkörper) ersetzen
    for (let w = 0; w < S.weeks; w++) for (const [wd, pn, dn, time] of S.slots) {
      const date = addDays(S.from, w * 7 + wd - 1);
      if (date < today) continue;
      const pl = d.plans.find(p => p.name === pn), dy = pl && pl.days.find(x => x.name === dn);
      L.tasks.push({ id: uid(), created: Date.now(), seq: 0, title: dn, cat: 'train', kind: 'once', date, days: [], every: 1, from: null, time, dur: S.dur, rem: (L.gymRem && L.gymRem.length ? L.gymRem : [60]).slice(), gym: true, pday: dy ? pl.id + '|' + dy.id : '', note: '' });
    }
  }
  if (pv >= 5 && pv < 8) { // v8: Brust – Schrägbank 3 Sätze, Brustpresse statt Dips, Kabel-Fliegende von unten
    const day = n => d.plans.filter(p => p.name === n.split(' ')[0]).flatMap(p => p.days).find(x => x.name === n);
    const ref = (n, ex) => SAMPLE.plans.flatMap(p => p.days).find(x => x.name === n).items.find(i => i.exId === ex);
    const a = day('Push A'), b = day('Push B');
    if (a) for (const it of a.items) if (it.exId === 'schraegbank_kh' && (it.sets || 0) < 3) it.sets = 3;
    if (b) for (const it of b.items) {
      if (it.exId === 'dips') { const r = ref('Push B', 'brustpresse_ma'); Object.assign(it, { exId: r.exId, varId: r.varId, rmin: r.rmin, rmax: r.rmax, note: r.note }); }
      else if (it.exId === 'kabelcross_hoch') { const r = ref('Push B', 'kabelcross_tief'); Object.assign(it, { exId: r.exId, varId: r.varId, note: r.note }); }
      else if (it.exId === 'waden_steh' && /Supersatz mit Dips/.test(it.note || '')) it.note = it.note.replace('Supersatz mit Dips', 'Supersatz mit Brustpresse');
    }
  }
  if (pv >= 5 && pv < 9) { // v9: Gym80 statt Technogym in allen Plänen; Werte der Technogym-Geräte bleiben im Verlauf
    const dev = id => DEV.find(x => x.id === id);
    for (const pl of d.plans) for (const day of pl.days) for (const it of day.items) {
      const tg = dev(it.varId); if (!tg || tg.brand !== 'Technogym') continue;
      const g = DEV.find(x => x.ex === it.exId && x.brand === 'Gym80'); if (g) it.varId = g.id;
    }
  }
  if (pv >= 5 && pv < 10) { // v10: Pull B – Rückenstrecker (45°-Bank) statt Hip Thrust
    const r = SAMPLE.plans.flatMap(p => p.days).find(x => x.name === 'Pull B').items.find(i => i.exId === 'rueckenstrecker');
    for (const day of d.plans.filter(p => p.name === 'Pull').flatMap(p => p.days)) if (day.name === 'Pull B' && !day.items.some(i => i.exId === r.exId))
      for (const it of day.items) if (it.exId === 'hipthrust') Object.assign(it, { ...r });
  }
  if (pv >= 5 && pv < 11) // v11: überall mindestens 3 Sätze in Push und Pull
    for (const it of d.plans.filter(p => p.name === 'Push' || p.name === 'Pull').flatMap(p => p.days).flatMap(x => x.items)) { if ((it.sets || 0) < 3) it.sets = 3; if (it.note) it.note = it.note.replace(' Alternative: Dips.', ''); }
  if (pv >= 5 && pv < 12) // v12: keine Supersätze mehr – normale Pausen, Hinweise ohne «Supersatz»
    for (const pl of SAMPLE.plans) for (const sd of pl.days) for (const day of d.plans.filter(p => p.name === pl.name).flatMap(p => p.days).filter(x => x.name === sd.name)) for (const it of day.items) {
      const r = sd.items.find(i => i.exId === it.exId);
      if (it.rest === 45) it.rest = r ? r.rest : null;
      if (/^Supersatz mit/.test(it.note || '')) it.note = r ? r.note : '';
    }
  if (pv >= 5 && pv < 13) { // v13: Hip Thrust und Dips überall ersetzen – auch in umbenannten Plänen und im laufenden Training
    const all = SAMPLE.plans.flatMap(p => p.days).flatMap(x => x.items), to = { hipthrust: all.find(i => i.exId === 'rueckenstrecker'), dips: all.find(i => i.exId === 'brustpresse_ma') };
    for (const day of d.plans.flatMap(p => p.days)) {
      day.items = day.items.filter(it => !(to[it.exId] && day.items.some(o => o.exId === to[it.exId].exId)));
      for (const it of day.items) { if (to[it.exId]) Object.assign(it, { ...to[it.exId] }); if (it.note) it.note = it.note.replace(/ Alternative: (Hip Thrust|Dips|Rückenstrecker \(45°-Hyperextension\))\./, ''); }
    }
    if (d.active) for (const it of d.active.items || []) {
      const r = to[it.exId]; if (!r || (it.sets || []).some(x => x.done) || d.active.items.some(o => o.exId === r.exId)) continue;
      Object.assign(it, { exId: r.exId, varId: r.varId, rest: r.rest, draft: null, hyp: false, t: { sets: r.sets, rmin: r.rmin, rmax: r.rmax, rest: r.rest, note: r.note } });
      for (const x of it.sets) { x.w = null; x.r = null; x.h = false; x.p = 0; }
    }
  }
  if (pv < SAMPLE.planV) d.planV = SAMPLE.planV;
  return d;
}
let saveChain = Promise.resolve();
function save() {
  const snap = JSON.parse(JSON.stringify(D));
  saveChain = saveChain.then(() => KV.set('data', snap)).catch(e => toast('Speichern fehlgeschlagen: ' + e.message));
  if (typeof pushSoon === 'function') { pushSoon(); backupSoon(); }
  return saveChain;
}
let saveT = 0;
const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(save, 300); };

const BEX = Object.fromEntries(EX.map(e => [e.id, e]));
const BDEV = Object.fromEntries(DEV.map(d => [d.id, d]));
function getEx(id) {
  const c = D.cex.find(x => x.id === id); if (c) return c;
  const b = BEX[id]; if (!b) return null;
  return D.exo[id] ? { ...b, ...D.exo[id] } : b;
}
const allEx = () => [...EX.map(e => getEx(e.id)), ...D.cex.filter(x => !x.del)];
function getDev(id) {
  const c = D.cdev.find(x => x.id === id); if (c) return c;
  const b = BDEV[id]; if (!b) return null;
  return D.devo[id] ? { ...b, ...D.devo[id] } : b;
}
const allDev = () => [...DEV.map(d => getDev(d.id)), ...D.cdev.filter(d => !d.del)];
const devsOf = exId => allDev().filter(d => d.ex === exId);
const varIds = exId => { const v = devsOf(exId).sort((a, b) => (b.brand === 'Gym80') - (a.brand === 'Gym80')).map(d => d.id); return v.length ? v : ['std']; };
const devLabel = d => !d ? 'Standard' : d.brand === 'Gym80' ? 'Gym80 ' + (d.number || d.name) : [d.brand, d.name].filter(Boolean).join(' ') + (d.number ? ' · Nr. ' + d.number : '');
const varLabel = id => id === 'std' ? 'Standard' : devLabel(getDev(id));
const hypAvail = varId => !!(getDev(varId) || {}).hyp;
const perHand = e => !!e && e.eq === 'kh' && e.ph !== false;
const exName = (id, snap) => (getEx(id) || {}).n || snap || 'Unbekannte Übung';
const ecc = (w, p) => r2(w * (1 + p / 100));

function media(exId, varId) {
  if (varId && U.photos['dev:' + varId]) return { own: U.photos['dev:' + varId], label: 'Eigenes Foto · ' + varLabel(varId) };
  if (U.photos['ex:' + exId]) return { own: U.photos['ex:' + exId], label: 'Eigenes Foto' };
  const e = getEx(exId) || {};
  const p = PHOTO[exId] || (e.photoFrom && PHOTO[e.photoFrom]);
  if (!p) return null;
  const sim = p[1] || (!PHOTO[exId] && e.photoFrom);
  const dv = varId && varId !== 'std' ? getDev(varId) : null;
  let label = sim ? 'Beispielfoto einer ähnlichen Übung' : 'Allgemeines Beispielfoto der Bewegung';
  if (dv) label += ' · zeigt nicht das Gerät ' + devLabel(dv);
  const short = (sim ? 'Ähnliche Übung · Beispielfoto' : 'Beispielfoto') + (dv ? ' · nicht dein Gerät' : '');
  return { a: 'img/' + p[0] + '_0.jpg', b: 'img/' + p[0] + '_1.jpg', label, short };
}
function photoHTML(m, cls = 'photo', alt = '') {
  if (!m) return `<div class="${cls}"><div class="ph" style="position:absolute;inset:0;display:grid;place-items:center;color:#aaa;text-align:center;padding:16px">Kein Foto hinterlegt.<br>Du kannst unter «Details» ein eigenes Foto hinzufügen.</div></div>`;
  const imgs = m.own ? `<img src="${m.own}" alt="${esc(alt)}">` : `<img src="${m.a}" alt="${esc(alt)} – Startposition"><img class="b" src="${m.b}" alt="${esc(alt)} – Endposition">`;
  return `<div class="${cls}${m.own ? '' : ' anim'}">${imgs}<div class="${cls === 'photo' ? 'cap' : 'wcap'}"><span class="badge">${esc(m.label)}</span></div></div>`;
}
function thumb(exId) {
  const m = media(exId);
  if (!m) return `<span class="thumb"></span>`;
  return `<img class="thumb" loading="lazy" src="${m.own || m.a}" alt="">`;
}

/* ---------- Auswertung ---------- */
// e1RM nach Epley: Gewicht × (1 + Wdh/30), gültig für 1–12 Wiederholungen und Gewicht > 0.
const e1 = (w, r) => !(w > 0) || !(r >= 1) || r > 12 ? null : r === 1 ? w : w * (1 + r / 30);
const modeKey = s => s.h ? 'H' + s.p : 'N';
const modeLabel = (h, p) => h ? 'Hypertrophie +' + p + ' %' : 'Normal';
function fmtSet(s, withEcc) {
  let t = fmtW(s.w) + ' × ' + s.r;
  if (s.h) t += withEcc && s.w > 0 ? ' (H · ' + fmtN(ecc(s.w, s.p)) + ' kg zurück)' : ' H';
  return t;
}
function lastRec(exId, varId, before = Infinity) {
  for (let i = D.sessions.length - 1; i >= 0; i--) {
    const s = D.sessions[i]; if (s.start >= before) continue;
    const sets = s.items.filter(x => x.exId === exId && x.varId === varId).flatMap(x => x.sets);
    if (sets.length) return { s, sets };
  }
  return null;
}
function lastOther(exId, varId) {
  for (let i = D.sessions.length - 1; i >= 0; i--) {
    const s = D.sessions[i];
    const it = s.items.find(x => x.exId === exId && x.varId !== varId && x.sets.length);
    if (it) return { s, varId: it.varId, vn: it.vn, sets: s.items.filter(x => x.exId === exId && x.varId === it.varId).flatMap(x => x.sets) };
  }
  return null;
}
function lastSummary(rec) {
  const hs = rec.sets.filter(s => s.h);
  const ps = [...new Set(hs.map(s => s.p))];
  let mode = !hs.length ? 'Normal' : hs.length === rec.sets.length && ps.length === 1 ? 'Hypertrophie +' + ps[0] + ' %' : 'teilweise Hypertrophie';
  const line = rec.sets.map(s => fmtW(s.w) + ' × ' + s.r + (s.h && hs.length !== rec.sets.length ? ' H' : '')).join(' / ');
  const eccLine = hs.length ? 'Beim Zurückführen: ' + hs.map(s => fmtN(ecc(s.w, s.p)) + ' kg').join(' / ') : '';
  return { mode, line, eccLine };
}
function progressOf(sessions) {
  const m = new Map();
  for (const s of sessions) {
    const best = new Map();
    for (const it of s.items) for (const st of it.sets) {
      const k = it.exId + '|' + it.varId + '|' + modeKey(st);
      if (!m.has(k)) m.set(k, { k, exId: it.exId, n: it.n, varId: it.varId, vn: it.vn, h: !!st.h, p: st.p || 0, ses: [], sets: 0 });
      m.get(k).sets++;
      const v = e1(st.w, st.r); if (v == null) continue;
      const b = best.get(k); if (!b || v > b.e) best.set(k, { e: v, w: st.w, r: st.r, t: s.start });
    }
    for (const [k, b] of best) m.get(k).ses.push(b);
  }
  return [...m.values()];
}
const AREAS = { up: ['Oberkörper', ['brust', 'ruecken', 'schultern', 'bizeps', 'trizeps']], low: ['Unterkörper', ['quadrizeps', 'beinbeuger', 'gesaess', 'huefte', 'waden']], core: ['Rumpf', ['bauch', 'unterer_ruecken']] };
function selMatch(sel, exId) {
  if (!sel || sel === 'all') return true;
  const g = (getEx(exId) || {}).g;
  if (sel.startsWith('a:')) return (AREAS[sel.slice(2)] || [, []])[1].includes(g);
  if (sel.startsWith('g:')) return g === sel.slice(2);
  if (sel.startsWith('x:')) return exId === sel.slice(2);
  return true;
}
function avgGainCard(ses, r) {
  const st = U.dash, sel = st.sel || 'all', rate = st.rate || 'w';
  const all = progressOf(ses).filter(p => p.ses.length >= 2);
  const exIds = [...new Set(progressOf(ses).map(p => p.exId))];
  const gs = [...new Set(exIds.map(id => (getEx(id) || {}).g).filter(Boolean))];
  const opt = (v, l) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`;
  const menu = `<select class="inp" data-c="gainSel" aria-label="Auswahl der Übungen">
    <optgroup label="Bereiche">${opt('all', 'Alle Übungen')}${Object.entries(AREAS).map(([k, [l]]) => opt('a:' + k, l)).join('')}</optgroup>
    ${gs.length ? `<optgroup label="Muskelgruppen">${Object.keys(GROUPS).filter(g => gs.includes(g)).map(g => opt('g:' + g, GROUPS[g])).join('')}</optgroup>` : ''}
    ${exIds.length ? `<optgroup label="Einzelne Übungen">${exIds.map(id => [id, exName(id)]).sort((a, b) => a[1].localeCompare(b[1], 'de')).map(([id, n]) => opt('x:' + id, n)).join('')}</optgroup>` : ''}</select>`;
  const seg = `<div class="segc" role="tablist" style="margin-top:8px">${[['w', 'pro Woche'], ['m', 'pro Monat'], ['p', 'im Zeitraum']].map(([k, l]) => `<button role="tab" data-a="gainRate" data-v="${k}" aria-selected="${rate === k}">${l}</button>`).join('')}</div>`;
  // je vergleichbare Übung (Übung + Gerät + Modus): erste vs. letzte Einheit im Zeitraum
  const rows = [];
  for (const p of all.filter(p => selMatch(sel, p.exId))) {
    const a = p.ses[0], b = p.ses[p.ses.length - 1], days = (b.t - a.t) / DAY;
    if (rate !== 'p' && days < 14) continue;
    const f = rate === 'w' ? 7 / days : rate === 'm' ? 30.44 / days : 1;
    rows.push({ p, pct: (b.e - a.e) / a.e * 100 * f, kg: (b.e - a.e) * f, days });
  }
  const unit = rate === 'w' ? 'pro Woche' : rate === 'm' ? 'pro Monat' : 'im Zeitraum';
  let body;
  if (!rows.length) {
    body = `<div class="gain-empty">Noch zu wenig Daten<span>${rate === 'p' ? 'Nötig sind mindestens 2 vergleichbare Einheiten einer Übung im Zeitraum.' : 'Für Werte pro Woche oder Monat braucht eine Übung mindestens 2 vergleichbare Einheiten, die 14 Tage oder mehr auseinanderliegen. Wähle einen längeren Zeitraum oder «im Zeitraum».'}</span></div>`;
  } else {
    const avgP = rows.reduce((a, x) => a + x.pct, 0) / rows.length, avgK = rows.reduce((a, x) => a + x.kg, 0) / rows.length;
    const sg = v => (v > 0 ? '+' : '') + fmtN(v, Math.abs(v) < 10 ? 2 : 1);
    body = `<div class="gain-v"><div><b class="${avgP > 0.005 ? 'up' : avgP < -0.005 ? 'dn' : ''}">${sg(avgP)} %</b><span>Ø ${unit}</span></div><div><b>${sg(avgK)} kg</b><span>Ø e1RM ${unit}</span></div></div>
      <p class="xs mut" style="margin:6px 0 10px">Mittelwert aus ${rows.length} ${rows.length === 1 ? 'Übung' : 'Übungen'}, jede zählt gleich. Verglichen werden nur Sätze am selben Gerät im selben Modus.</p>
      <div class="gain-list">${rows.sort((x, y) => y.pct - x.pct).map(x => `<button class="gain-row" data-a="exOpen" data-id="${x.p.exId}"><span class="tx"><span class="t1">${esc(exName(x.p.exId, x.p.n))}</span><span class="t2">${esc(varLabel(x.p.varId) || x.p.vn)}${x.p.h ? ' · H +' + x.p.p + ' %' : ''} · ${Math.round(x.days)} Tage</span></span><span class="gv ${x.pct > 0.005 ? 'up' : x.pct < -0.005 ? 'dn' : ''}">${sg(x.pct)} %<small>${sg(x.kg)} kg</small></span></button>`).join('')}</div>`;
  }
  return `<section class="sec card gain"><div class="sh"><h3>Ø Kraftzuwachs</h3><span class="xs mut">geschätzte Maximalkraft</span></div>${menu}${seg}${body}</section>`;
}
function rangeOf(p, from, to) {
  const now = Date.now(), end = dayStart(now) + DAY - 1, d = new Date(dayStart(now));
  if (p === 'custom') { const f = parseDay(from), t = parseDay(to); return { from: f ?? dayStart(now - 29 * DAY), to: (t ?? dayStart(now)) + DAY - 1 }; }
  if (p === 'all') return { from: D.sessions.length ? dayStart(D.sessions[0].start) : dayStart(now), to: end };
  if (p === '1w') return { from: dayStart(now - 6 * DAY), to: end };
  const months = { '1m': 1, '3m': 3, '6m': 6, '1y': 12 }[p] || 1;
  d.setMonth(d.getMonth() - months); d.setDate(d.getDate() + 1);
  return { from: d.getTime(), to: end };
}

/* ---------- Oberfläche: Grundgerüst ---------- */
let toastT = 0;
function toast(msg, opt = {}) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = opt.title ? `<b>${esc(opt.title)}</b><span>${esc(msg)}</span>` : esc(msg);
  t.hidden = false; t.classList.toggle('topt', !!(U.workOpen && D && D.active)); t.classList.toggle('pr', !!opt.pr);
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, opt.ms || 2600);
}
// Bestleistung: Vergleich mit allen früheren Sätzen derselben Übung, desselben Geräts und Modus (inkl. Zuschlag)
function prCheck(it, s) {
  const mk = modeKey(s), e = e1(s.w, s.r);
  let any = false, bestE = 0, bestW = 0;
  const take = st => { if (modeKey(st) !== mk) return; any = true; const v = e1(st.w, st.r); if (v != null && v > bestE) bestE = v; if (st.w > bestW) bestW = st.w; };
  for (const ss of D.sessions) for (const x of ss.items) if (x.exId === it.exId && x.varId === it.varId) x.sets.forEach(take);
  for (const x of D.active.items) if (x.exId === it.exId && x.varId === it.varId) for (const st of x.sets) if (st !== s && st.done) take(st);
  if (!any) return null;
  const eP = e != null && e > bestE + 1e-9, wP = s.w > 0 && s.w > bestW;
  return eP || wP ? { eP, wP, e, bestE, bestW } : null;
}
function ask(title, text, ok = 'OK', danger = false, cancel = 'Abbrechen') {
  return new Promise(res => {
    const el = document.createElement('div');
    el.className = 'scrim dlg';
    el.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="dlgT"><h2 id="dlgT" style="margin:8px 0 6px">${esc(title)}</h2>${text ? `<p class="mut" style="margin:0 0 16px">${text}</p>` : ''}<div class="stack"><button class="btn lg blk ${danger ? 'dng' : 'pri'}" data-r="1">${esc(ok)}</button>${cancel ? `<button class="btn lg blk" data-r="0">${esc(cancel)}</button>` : ''}</div></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b || e.target === el) { el.remove(); res(b ? b.dataset.r === '1' : false); } });
    document.body.appendChild(el);
    el.querySelector('[data-r="1"]').focus();
  });
}
function openSheet(render, opts = {}) { U.sheet = { render, ...opts }; drawSheet(); }
function closeSheet() { U.sheet = null; const s = $('#sheet'); if (s) s.innerHTML = ''; }
function drawSheet() {
  const host = $('#sheet');
  if (!U.sheet) { host.innerHTML = ''; return; }
  const st = host.querySelector('.sheet')?.scrollTop || 0;
  const full = U.sheet.full;
  const pl = full && host.querySelector('#pkList'), pst = pl ? pl.scrollTop : 0;
  host.innerHTML = `<div class="scrim" data-a="sheetBg"><div class="sheet${full ? ' full' : ''}" role="dialog" aria-modal="true"><div class="grab"></div>${U.sheet.render()}</div></div>`;
  host.querySelector('.sheet').scrollTop = st;
  if (full && $('#pkList')) $('#pkList').scrollTop = pst;
}

const TABS = [['training', 'Training', 'train'], ['verlauf', 'Verlauf', 'hist'], ['dashboard', 'Dashboard', 'dash'], ['uebungen', 'Übungen', 'lib'], ['mehr', 'Einstellungen', 'more']];
function nav(view, params = {}) { U.stack.push({ view, params }); render(); window.scrollTo(0, 0); }
function back() { U.stack.pop(); render(); }
function setTab(t) { U.tab = t; U.stack = []; render(); window.scrollTo(0, 0); }

function render() {
  document.body.classList.toggle('sportmode', U.mode === 'sport');
  document.body.classList.toggle('lifemode', U.mode === 'life');
  document.body.classList.toggle('appmode', U.mode === 'app');
  if (U.mode === 'sport') { renderSport(); return; }
  if (U.mode === 'life') { renderLife(); return; }
  if (U.mode === 'app') { renderApp(); return; }
  const top = U.stack[U.stack.length - 1];
  const v = top ? VIEWS[top.view](top.params) : VIEWS[U.tab]();
  const head = top
    ? `<div class="top"><button class="iconbtn" data-a="back" aria-label="Zurück">${ico('back')}</button><div class="ttl">${esc(v.title)}</div>${v.right || '<span style="width:44px"></span>'}</div>`
    : `<div class="top">${homeBtn()}<h1>${esc(v.title)}</h1>${v.right || ''}</div>`;
  $('#app').innerHTML = head + v.html;
  $('#tabs').innerHTML = TABS.map(([k, l, i]) => `<button data-a="tab" data-t="${k}" ${U.tab === k ? 'aria-current="page"' : ''}>${ico(i)}<span>${l}</span></button>`).join('');
  drawCharts();
  if (U.sheet) drawSheet();
}

/* ---------- Startauswahl und Sport ---------- */
const SPORTS = { ucl: ['Champions League', 'CL'], rma: ['Real Madrid', 'RM'], f1: ['Formel 1', 'F1'], scb: ['SC Bern', 'SCB'], eht: ['Euro Hockey Tour', 'EHT'], wm: ['Eishockey-WM', 'WM'] };
const SRC_LABEL = { ...Object.fromEntries(Object.entries(SPORTS).map(([k, v]) => [k, v[0]])), manual: 'Eishockey-WM' };
const ZH = { timeZone: 'Europe/Zurich' };
const zhDay = t => new Date(t).toLocaleDateString('sv-SE', ZH); // JJJJ-MM-TT in Zürcher Zeit
const homeBtn = () => `<button class="iconbtn hb" data-a="home" aria-label="Startseite">${ico('home')}</button>`;
function chooserHtml() {
  const n = unread();
  return `<div class="choose" role="dialog" aria-modal="true" aria-label="Bereich wählen"><div class="ch-top"><p class="ch-hi">Fittrack</p>
    <button class="iconbtn ch-b" data-a="inbox" aria-label="Mitteilungen${n ? ', ' + n + ' ungelesen' : ''}">${ico('bell')}${n ? `<i class="ch-n" aria-hidden="true">${n > 99 ? '99+' : n}</i>` : ''}</button>
    <button class="iconbtn ch-b" data-a="appSet" aria-label="Einstellungen">${ico('more')}</button></div>
    ${[6, 0, 1].includes(new Date().getDay()) ? `<button class="ch-rv" data-a="review">${ico('dash')}<span class="grow"><b>Wochenrückblick</b> KW ${kwOf(reviewWeek())}</span>${ico('chev')}</button>` : ''}
    <button class="ch-tile gym" data-a="pickMode" data-v="gym">${ico('train', 'ico ch-i')}<b>Gym</b><span>Pläne, Training, Fortschritt</span></button>
    <button class="ch-tile sport" data-a="pickMode" data-v="sport">${ico('sport', 'ico ch-i')}<b>Sport</b><span>Kommende Spiele und Kalender</span></button>
    <button class="ch-tile life" data-a="pickMode" data-v="life">${ico('life', 'ico ch-i')}<b>Life</b><span>Aufgaben, Wochenplan, Erinnerungen</span></button></div>`;
}
function showChooser(force) {
  if (D && D.active && !force) { U.mode = 'gym'; return; }
  const q = new URLSearchParams(location.search).get('modus');
  if (!force && (q === 'gym' || q === 'sport' || q === 'life')) { U.mode = q; render(); if (q === 'sport') loadSport(); return; }
  let el = $('#chooser');
  if (!el) { el = document.createElement('div'); el.id = 'chooser'; document.body.appendChild(el); }
  el.innerHTML = chooserHtml();
  el.hidden = false;
}
const hideChooser = () => { const el = $('#chooser'); if (el) el.hidden = true; };
async function loadSport(force) {
  loadSportExtra(force);
  if (!U.sport) { try { U.sport = await KV.get('sport'); } catch (e) { } }
  if (U.sportLoading) return;
  if (!force && U.sportFetched && Date.now() - U.sportFetched < 10 * 60e3) return;
  U.sportLoading = true;
  try {
    const r = await fetch('sport/events.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    U.sport = await r.json(); U.sportFetched = Date.now(); U.sportErr = null;
    KV.set('sport', U.sport).catch(() => { });
  } catch (e) { U.sportErr = navigator.onLine ? 'Spielplan konnte nicht geladen werden.' : 'Kein Internet. Angezeigt wird der zuletzt geladene Stand.'; }
  U.sportLoading = false;
  if (U.mode === 'sport') renderSport();
  if (U.mode === 'app' && U.appView === 'review' && !U.sheet) render();
}
function calUrl() { const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, ''); return base.replace(/^https?:/, 'webcal:') + 'sport/fittrack-sport.ics'; }
const sportHidden = e => { const h = D.settings.sportHide || []; return h.length > 0 && [e.src, ...(e.also || [])].filter(k => SPORTS[k]).every(k => h.includes(k)); };
function renderSport() {
  const hide = D.settings.sportHide || [];
  if (U.sportF && hide.includes(U.sportF)) U.sportF = 'all';
  const f = U.sportF || 'all', data = U.sport, view = U.sportView || 'games';
  const all = data && Array.isArray(data.events) ? data.events : [];
  const nowT = Date.now();
  const ev = all.filter(e => !sportHidden(e) && (f === 'all' || e.src === f || (e.also || []).includes(f)) && (e.allDay ? e.start >= zhDay(nowT) : Date.parse(e.end || e.start) > nowT - 2 * 3600e3));
  const today = zhDay(nowT), tomorrow = zhDay(nowT + DAY);
  let list = '', cur = '';
  for (const e of ev.slice(0, 300)) {
    const day = e.allDay ? e.start : zhDay(e.start);
    if (day !== cur) {
      if (cur) list += '</ol>';
      const d = new Date(day + 'T12:00:00');
      const lbl = day === today ? 'Heute' : day === tomorrow ? 'Morgen' : d.toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });
      list += `<h3 class="sp-day">${esc(lbl)}${day === today || day === tomorrow ? `<span>${esc(d.toLocaleDateString('de-CH', { weekday: 'short', day: 'numeric', month: 'numeric' }))}</span>` : ''}</h3><ol class="sp-list">`;
      cur = day;
    }
    const tags = [e.src, ...(e.also || [])].filter((v, i, a) => SPORTS[v] && a.indexOf(v) === i);
    const time = e.allDay || e.tbd ? 'offen' : new Date(e.start).toLocaleTimeString('de-CH', { ...ZH, hour: '2-digit', minute: '2-digit' });
    list += `<li class="sp-it"><span class="sp-t${e.allDay || e.tbd ? ' tbd' : ''}">${esc(time)}</span><div class="tx"><div class="t1">${esc(e.title)}</div><div class="t2">${tags.map(t => `<i class="sp-tag ${t}">${SPORTS[t][1]}</i>`).join('')} ${esc(e.comp)}${e.venue ? ' · ' + esc(e.venue) : ''}</div></div></li>`;
  }
  if (cur) list += '</ol>';
  const bad = data && data.sources ? Object.entries(data.sources).filter(([, v]) => !v.ok).map(([k]) => SRC_LABEL[k] || k) : [];
  const subscribed = D.settings.sportSub;
  const calCard = `  <section class="cal-card${subscribed ? ' done' : ''}">
    ${subscribed ? `<div class="row"><span class="cal-ok">${ico('cal')}</span><div class="grow"><b>Kalender «Fittrack Sport» abonniert</b><div class="sm">Neue und verschobene Spiele kommen automatisch, mit Hinweis 1 Tag vorher.</div></div></div>
      <details class="cal-help"><summary>Anleitung und Link</summary>${calHelp()}</details>`
    : `<b class="cal-h">Alle Spiele im Apple-Kalender</b><p class="sm" style="margin:4px 0 12px">Einmal abonnieren. Danach trägt dein iPhone neue und verschobene Spiele selbst ein, jeweils mit Hinweis 1 Tag vorher.</p>
      <a class="btn pri blk lg" href="${esc(calUrl())}" data-a="subCal">${ico('cal')} Im Kalender abonnieren</a>${calHelp()}`}
  </section>`;
  const tabs = `<div class="segc lf-tabs" role="tablist" aria-label="Ansicht">${[['games', 'Spiele'], ['results', 'Resultate'], ['tables', 'Tabellen'], ['settings', 'Einstellungen']].map(([k, l]) => `<button role="tab" data-a="sportView" data-v="${k}" aria-selected="${view === k}">${l}</button>`).join('')}</div>`;
  const stand = data ? `<p class="xs mut" style="text-align:center;margin-top:18px">Stand ${esc(new Date(data.updated).toLocaleString('de-CH', { ...ZH, day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }))} · Quellen: ESPN, SC Bern, Swiss Ice Hockey</p>` : '';
  if (view === 'settings') {
    $('#app').innerHTML = `<div class="top">${homeBtn()}<h1>Sport</h1>${modeSw('sport')}</div>${tabs}<div class="sec">${calCard}</div>
    <section class="sset"><h2>Angezeigte Wettbewerbe</h2><div class="card stack sp-show">${Object.entries(SPORTS).map(([k, v]) => `<label class="lf-sw"><input type="checkbox" role="switch" data-c="sportShow" data-k="${k}" ${hide.includes(k) ? '' : 'checked'}><span class="grow"><b><i class="sp-tag ${k}">${v[1]}</i> ${esc(v[0])}</b></span></label>`).join('')}
    <p class="note" style="margin:0">Gilt für die Listen in Fittrack. Das Kalender-Abo enthält immer alle Spiele.</p></div></section>${sportPushCard()}${stand}`;
    $('#tabs').innerHTML = ''; return;
  }
  if (view === 'results' || view === 'tables') { $('#app').innerHTML = `<div class="top">${homeBtn()}<h1>Sport</h1>${modeSw('sport')}</div>${tabs}${view === 'results' ? sportResults() : sportTables()}`; $('#tabs').innerHTML = ''; loadSportExtra(); return; }
  const h = `<div class="top">${homeBtn()}<h1>Sport</h1>${modeSw('sport')}</div>${tabs}
  ${subscribed ? '' : `<button class="lf-line" data-a="sportView" data-v="settings">${ico('cal')}<span class="grow">Alle Spiele im Apple-Kalender</span><span class="lnk">Abonnieren</span></button>`}
  <div class="chips" style="margin-top:14px" role="group" aria-label="Filter">${[['all', 'Alle'], ...Object.entries(SPORTS).filter(([k]) => !hide.includes(k)).map(([k, v]) => [k, v[0]])].map(([k, l]) => `<button class="chip" data-a="sportF" data-v="${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div>
  ${U.sportErr ? `<p class="note" role="status">${esc(U.sportErr)}</p>` : ''}
  ${bad.length ? `<p class="note">Zuletzt nicht erreichbar: ${esc(bad.join(', '))}. Es werden die letzten bekannten Spiele gezeigt.</p>` : ''}
  ${!data ? `<div class="card empty sec">${U.sportLoading || !U.sportErr ? 'Spielplan wird geladen …' : 'Noch kein Spielplan geladen. Öffne die Seite mit Internet.'}</div>` : ev.length ? list : `<div class="card empty sec">Keine kommenden Spiele${f === 'all' ? '' : ' für ' + esc(SPORTS[f][0])}.</div>`}
  ${stand}`;
  $('#app').innerHTML = h;
  $('#tabs').innerHTML = '';
}
function calHelp() {
  return `<ol class="cal-steps sm"><li>Auf «Im Kalender abonnieren» tippen und «Abonnieren» bestätigen.</li><li>Im nächsten Fenster <b>«Hinweise entfernen» ausschalten</b>, sonst zeigt das iPhone die Erinnerung 1 Tag vorher nicht an.</li><li>Auf «Hinzufügen» tippen. Der Kalender heisst «Fittrack Sport».</li></ol>
  <p class="xs mut" style="margin:6px 0 0">Funktioniert der Knopf nicht: Link kopieren und in der Kalender-App unter Kalender → Kalender hinzufügen → Kalenderabonnement einfügen.</p>
  <button class="btn ghost" style="min-height:36px;padding:0" data-a="copyCal">Link kopieren</button>`;
}

/* ---------- Life: Aufgaben, Wochenplanung, Erinnerungen ---------- */
const LCAT = { train: ['Training', '#b3401f'], tiere: ['Tiere', '#b7791f'], pflanzen: ['Pflanzen', '#2f7d4a'], haushalt: ['Haushalt', '#2f62a8'], termin: ['Termin', '#7a3fa0'], sonst: ['Sonstiges', '#6a6c72'] };
const WORDER = [1, 2, 3, 4, 5, 6, 0]; // Mo … So (Date.getDay)
const WLONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const REMS = [[0, 'Zur Zeit'], [10, '10 Min.'], [30, '30 Min.'], [60, '1 Std.'], [120, '2 Std.'], [1440, '1 Tag']];
const LIDEAS = [
  { title: 'Geckos füttern', cat: 'tiere', kind: 'repeat', days: [2, 4, 6] },
  { title: 'Pflanzen giessen', cat: 'pflanzen', kind: 'repeat', days: [3, 0] },
  { title: 'Wäsche waschen', cat: 'haushalt', kind: 'repeat', days: [6] },
  { title: 'Einkaufen', cat: 'haushalt', kind: 'once' },
  { title: 'Rechnungen zahlen', cat: 'sonst', kind: 'once' }
];
const lifeFresh = () => ({ tasks: [], done: {}, skip: {}, plan: { on: true, day: 0, time: '18:00', rem: [0] }, gymTime: '18:00', gymRem: [60], gymDur: 90 });
const addDays = (s, n) => { const d = new Date(parseDay(s)); d.setDate(d.getDate() + n); return isoDay(d); };
const wdOf = s => new Date(parseDay(s)).getDay();
const monOf = s => addDays(s, -((wdOf(s) + 6) % 7));
const kwOf = s => { const d = new Date(parseDay(s)); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - w1) / DAY - 3 + (w1.getDay() + 6) % 7) / 7); };
const hm = s => { const [h, m] = String(s || '0:0').split(':'); return (+h * 60 + +m) * 60e3; };
const dShort = s => { const d = new Date(parseDay(s)); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
const dLong = s => new Date(parseDay(s)).toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });
const wkRange = mon => { const a = new Date(parseDay(mon)), b = new Date(parseDay(addDays(mon, 6))); return a.getDate() + '.' + (a.getMonth() === b.getMonth() ? '' : (a.getMonth() + 1) + '.') + '–' + b.toLocaleDateString('de-CH', { day: 'numeric', month: 'long' }); };
function fmtRem(m, short) {
  if (!m) return short ? 'Zur Zeit' : 'Zur Startzeit';
  const s = m % 1440 === 0 ? (m / 1440) + (m === 1440 ? ' Tag' : ' Tage') : m % 60 === 0 ? (m / 60) + ' Std.' : m > 60 ? Math.floor(m / 60) + ' Std. ' + (m % 60) + ' Min.' : m + ' Min.';
  return short ? s : s + ' vorher';
}
function firstOcc(t) { let s = t.from; for (let i = 0; i < 14; i++) { if (t.days.includes(wdOf(s))) return s; s = addDays(s, 1); } return t.from; }
function occursOn(t, day) {
  if (t.kind === 'once') return t.date === day;
  if (!t.days || !t.days.length || day < t.from || (t.until && day > t.until) || !t.days.includes(wdOf(day))) return false;
  const e = t.every || 1; if (e === 1) return true;
  const w = Math.round((parseDay(monOf(day)) - parseDay(monOf(firstOcc(t)))) / (7 * DAY));
  return w >= 0 && w % e === 0;
}
function occs(day) {
  const L = D.life;
  return L.tasks.filter(t => occursOn(t, day) && !L.skip[t.id + '|' + day]).map(t => ({ t, day, k: t.id + '|' + day, done: !!L.done[t.id + '|' + day] }))
    .sort((a, b) => (a.done - b.done) || ((a.t.time || '99') < (b.t.time || '99') ? -1 : (a.t.time || '99') > (b.t.time || '99') ? 1 : (a.t.created || 0) - (b.t.created || 0)));
}
const occStart = o => parseDay(o.day) + hm(o.t.time);
const gymTasks = mon => D.life.tasks.filter(t => t.gym && t.kind === 'once' && t.date >= mon && t.date <= addDays(mon, 6));
function overdue(today) {
  const L = D.life, min = addDays(today, -14);
  return L.tasks.filter(t => t.kind === 'once' && t.date < today && t.date >= min && !L.done[t.id + '|' + t.date]).sort((a, b) => a.date < b.date ? -1 : 1).map(t => ({ t, day: t.date, k: t.id + '|' + t.date, done: false, late: true }));
}
const repText = t => (t.every > 1 ? `Alle ${t.every} Wochen · ` : '') + (t.days.length === 7 ? 'Täglich' : WORDER.filter(d => t.days.includes(d)).map(d => WD[d]).join(' · '));

/* Kalender (.ics): nur Aufgaben mit fixer Uhrzeit */
const calSig = t => JSON.stringify([t.title, t.kind, t.date, t.days, t.every, t.from, t.time, t.dur, t.rem, t.note]);
const planSig = p => JSON.stringify([p.day, p.time, p.rem]);
function calPending(all) {
  const L = D.life, today = isoDay(Date.now());
  const list = L.tasks.filter(t => t.time && (t.kind === 'repeat' || t.date >= today) && (all || t.cal !== calSig(t)));
  const plan = L.plan.on && (all || L.plan.cal !== planSig(L.plan));
  return { list, plan, n: list.length + (plan ? 1 : 0) };
}
const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function icsFold(line) {
  const enc = new TextEncoder(); let out = '', cur = '', n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += cur + '\r\n '; cur = ''; n = 1; } cur += ch; n += b; }
  return out + cur;
}
const icsT = t => { const d = new Date(t); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; };
const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const trig = m => !m ? 'PT0S' : m % 1440 === 0 ? `-P${m / 1440}D` : m % 60 === 0 ? `-PT${m / 60}H` : `-PT${m}M`;
function icsEvent(o) {
  const L = ['BEGIN:VEVENT', 'UID:' + o.uid, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), 'SEQUENCE:' + (o.seq || 0),
    'SUMMARY:' + icsEsc(o.title), 'DTSTART;TZID=Europe/Zurich:' + icsT(o.start), 'DTEND;TZID=Europe/Zurich:' + icsT(o.start + (o.dur || 60) * 60e3)];
  if (o.rrule) L.push('RRULE:' + o.rrule);
  if (o.cat) L.push('CATEGORIES:' + icsEsc(o.cat));
  if (o.note) L.push('DESCRIPTION:' + icsEsc(o.note));
  for (const m of o.rem || []) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(o.title), 'TRIGGER:' + trig(m), 'END:VALARM');
  L.push('END:VEVENT');
  return L;
}
function lifeIcs(p) {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fittrack//Life//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Zurich', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE'];
  for (const t of p.list) {
    const day = t.kind === 'once' ? t.date : firstOcc(t);
    out.push(...icsEvent({
      uid: t.id + '@fittrack-life', seq: t.nseq ?? t.seq, title: t.title, start: parseDay(day) + hm(t.time), dur: t.dur, rem: D.life.calAlarm === false ? [] : t.rem, note: t.note, cat: (LCAT[t.cat] || LCAT.sonst)[0],
      rrule: t.kind === 'repeat' ? `FREQ=WEEKLY;WKST=MO${t.every > 1 ? ';INTERVAL=' + t.every : ''};BYDAY=${WORDER.filter(d => t.days.includes(d)).map(d => BYDAY[d]).join(',')}` : null
    }));
  }
  if (p.plan) {
    const P = D.life.plan, today = isoDay(Date.now());
    let s = today; while (wdOf(s) !== P.day) s = addDays(s, 1);
    out.push(...icsEvent({ uid: 'wochenplanung@fittrack-life', seq: P.nseq ?? P.seq, title: 'Nächste Woche planen: Gym-Zeiten festlegen', start: parseDay(s) + hm(P.time), dur: 15, rem: D.life.calAlarm === false ? [] : P.rem, note: 'Fittrack öffnen → Life → «Nächste Woche planen».', rrule: 'FREQ=WEEKLY;BYDAY=' + BYDAY[P.day] }));
  }
  out.push('END:VCALENDAR');
  return out.map(icsFold).join('\r\n') + '\r\n';
}
// Öffnet die Kalenderdatei (iPhone: «Alle hinzufügen»); share = über das Teilen-Menü
async function lifeCal(share, all) {
  const L = D.life, p = calPending(all);
  if (!p.n) { toast('Alle Termine sind schon im Kalender'); return; }
  for (const t of p.list) t.nseq = t.cal && t.cal !== calSig(t) ? (t.seq || 0) + 1 : (t.seq || 0);
  L.plan.nseq = L.plan.cal && L.plan.cal !== planSig(L.plan) ? (L.plan.seq || 0) + 1 : (L.plan.seq || 0);
  const ics = lifeIcs(p), name = 'fittrack-life.ics';
  let ok = false;
  if (share) {
    try {
      const file = new File([ics], name, { type: 'text/calendar' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Fittrack Life' }); ok = true; }
    } catch (e) { if (e.name === 'AbortError') { for (const t of p.list) delete t.nseq; delete L.plan.nseq; return; } }
  }
  if (!ok) {
    const a = document.createElement('a');
    a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); a.download = name; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1500);
  }
  for (const t of p.list) { t.seq = t.nseq; delete t.nseq; t.cal = calSig(t); }
  if (p.plan) { L.plan.seq = L.plan.nseq; L.plan.cal = planSig(L.plan); }
  delete L.plan.nseq;
  await save(); if (U.mode === 'life') renderLife();
  toast(`${p.n} ${p.n === 1 ? 'Termin' : 'Termine'} bereit. Im Kalender auf «Alle hinzufügen» tippen.`, { ms: 5000 });
}

/* Push-Mitteilungen über den Fittrack-Server (Cloudflare Worker) */
const PUSH_API = 'https://fittrack-push.fittrack-1cff09.workers.dev';
const VAPID_PUB = 'BCVp6qKpuianIZKx4EcWxGz5Uhm1zY0culQIBZzyIvg00dj2l9YFtTkNFDjHVpTWaQWFFZipEhJSxwqVACvU80c';
const PUSH_DAYS = 60;
const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); const b = atob(s + '='.repeat((4 - s.length % 4) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); };
const hashStr = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const pushReady = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
// Alle Erinnerungen der nächsten 60 Tage (ohne erledigte), dazu die Wochenplanung, solange die Woche danach leer ist
function pushItems() {
  const L = D.life, now = Date.now() + 30e3, today = isoDay(Date.now()), out = [];
  for (let i = 0; i < PUSH_DAYS; i++) {
    const day = addDays(today, i);
    for (const o of occs(day)) {
      if (!o.t.time || o.done) continue;
      for (const m of o.t.rem || []) {
        const at = occStart(o) - m * 60e3; if (at <= now) continue;
        const when = m >= 720 ? `${day === addDays(isoDay(at), 1) ? 'Morgen' : WD[wdOf(day)] + ', ' + dShort(day)} um ${o.t.time} Uhr` : m ? `In ${fmtRem(m, true)} · ${o.t.time} Uhr` : `Jetzt · ${o.t.time} Uhr`;
        out.push({ at, t: o.t.title, b: when, g: o.k + ':' + m });
      }
    }
    const rv = D.settings.review !== false, planDay = L.plan.on ? L.plan.day : 0;
    if ((L.plan.on || rv) && wdOf(day) === planDay) {
      const at = parseDay(day) + hm(L.plan.on ? L.plan.time : '18:00'), nx = addDays(monOf(day), 7), open = L.plan.on && !gymTasks(nx).length;
      if (at > now && (open || rv)) out.push(open && rv ? { at, t: 'Wochenrückblick und Planung', b: `Schau auf deine Woche zurück und leg die Gym-Zeiten für KW ${kwOf(nx)} fest.`, g: 'plan-' + day, u: './?ansicht=rueckblick' }
        : open ? { at, t: 'Nächste Woche planen', b: `Leg deine Gym-Zeiten für KW ${kwOf(nx)} fest.`, g: 'plan-' + day } : { at, t: 'Dein Wochenrückblick', b: `KW ${kwOf(monOf(day))} ist geschafft. Tippe für den Rückblick.`, g: 'plan-' + day, u: './?ansicht=rueckblick' });
    }
  }
  return out.sort((a, b) => a.at - b.at).slice(0, 1000);
}
let pushT = 0;
const pushSoon = () => { if (U.push && U.push.on) { clearTimeout(pushT); pushT = setTimeout(() => pushSync(), 2500); } };
async function pushSync(force) {
  const P = U.push; if (!P || !P.on || !D || !D.life) return;
  const items = pushItems(), sport = D.settings.sportPush, h = hashStr(JSON.stringify([items, sport]));
  if (!force && h === P.hash && Date.now() - (P.synced || 0) < 12 * 3600e3) return;
  try {
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (!sub) { P.on = false; P.err = 'Das iPhone hat Push beendet. Bitte wieder einschalten.'; }
    else {
      const r = await fetch(PUSH_API + '/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: P.id, sub: sub.toJSON(), items, sport }) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      Object.assign(P, { hash: h, synced: Date.now(), n: items.length, err: null });
    }
  } catch (e) { P.err = navigator.onLine ? 'Abgleich mit dem Server fehlgeschlagen (' + (e.message || e) + '). Wird wiederholt.' : 'Offline. Der Abgleich wird nachgeholt.'; }
  await KV.set('push', P);
  if (!U.sheet && (U.mode === 'app' || (U.mode === 'life' && U.lfView === 'settings'))) render();
}
const pushDiag = (step, extra = {}) => { try { fetch(PUSH_API + '/diag', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ step, v: VERSION, standalone: standalone(), push: 'PushManager' in window, sw: 'serviceWorker' in navigator, reg: !!U.swReg, perm: 'Notification' in window ? Notification.permission : 'none', ...extra }) }).catch(() => { }); } catch (e) { } };
function pushOn() {
  pushDiag('tap');
  if (!pushReady() || !standalone()) { ask('Push einschalten', 'Das geht nur in der installierten App: Fittrack über das Symbol auf dem Home-Bildschirm öffnen (iOS 16.4 oder neuer).', 'OK', false, ''); return; }
  if (Notification.permission === 'denied') { ask('Mitteilungen sind aus', 'Erlaube sie unter iOS-Einstellungen → Mitteilungen → Fittrack und versuch es nochmals.', 'OK', false, ''); return; }
  const reg = U.swReg;
  if (!reg) { ask('Noch nicht bereit', 'Fittrack lädt gerade. Versuch es in ein paar Sekunden nochmals.', 'OK', false, ''); return; }
  // Safari verlangt, dass subscribe() direkt beim Tippen aufgerufen wird; es fragt dabei selbst nach der Erlaubnis.
  const opts = { userVisibleOnly: true, applicationServerKey: unb64u(VAPID_PUB) };
  pushOnRest(reg.pushManager.subscribe(opts));
}
async function pushOnRest(subP) {
  try {
    const sub = await subP;
    if (!sub) throw new Error('Kein Push-Abo erhalten');
    const id = (U.push && U.push.id) || [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    U.push = { on: true, id, since: Date.now() };
    if (D.life.calAlarm !== false) { D.life.calAlarm = false; save(); }
    await pushSync(true);
    if (U.push.err) { pushDiag('sync-error', { msg: U.push.err }); toast(U.push.err); render(); return; }
    pushDiag('ok'); render(); pushTest();
  } catch (e) {
    const msg = (e && (e.name ? e.name + ': ' : '') + (e.message || '')) || String(e);
    pushDiag('error', { msg });
    U.push = { ...(U.push || {}), on: false, err: 'Einschalten fehlgeschlagen: ' + msg }; KV.set('push', U.push);
    render();
    ask('Push konnte nicht eingeschaltet werden', esc(Notification.permission === 'denied' ? 'Mitteilungen sind nicht erlaubt. Einschalten unter iOS-Einstellungen → Mitteilungen → Fittrack.' : msg), 'OK', false, '');
  }
}
async function pushOff() {
  const P = U.push; if (!P) return;
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { }
  try { await fetch(PUSH_API + '/off', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: P.id }) }); } catch (e) { }
  U.push = { on: false, id: P.id }; await KV.set('push', U.push); render(); toast('Push ausgeschaltet');
}
async function pushTest() {
  try { const r = await fetch(PUSH_API + '/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: U.push.id }) }); toast(r.ok ? 'Test-Mitteilung gesendet' : 'Test fehlgeschlagen (' + r.status + ')'); }
  catch (e) { toast('Server nicht erreichbar'); }
}

/* Mitteilungen: Übersicht und Zähler am App-Symbol (nur ungelesene) */
const unread = () => (U.inbox || []).filter(x => !x.read).length;
async function inboxLoad() { try { U.inbox = (await KV.get('inbox')) || []; } catch (e) { U.inbox = U.inbox || []; } appBadge(); }
async function inboxSave() { U.inbox = (U.inbox || []).slice(0, 100); await KV.set('inbox', U.inbox); appBadge(); }
function inboxAdd(t, b, read) { U.inbox = [{ id: uid(), t, b, at: Date.now(), read: !!read }, ...(U.inbox || [])]; return inboxSave(); }
function appBadge() {
  const n = unread();
  if ('setAppBadge' in navigator) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => { });
  const el = $('#chooser'); if (el && !el.hidden) el.innerHTML = chooserHtml();
}

/* Mitteilungen (solange Fittrack offen ist) und App-Symbol */
let lfLast = Date.now();
async function lfNotify(title, body, tag) {
  let shown = false;
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      if (reg) { await reg.showNotification(title, { body, tag, icon: 'icons/icon-192.png', data: { url: './?modus=life' } }); shown = true; }
      else { new Notification(title, { body, tag }); shown = true; }
    } catch (e) { }
  }
  if (!shown || document.visibilityState === 'visible') toast(body, { title, ms: 7000 });
  inboxAdd(title, body, document.visibilityState === 'visible');
}
function lifeTick() {
  if (!D || !D.life) return;
  const L = D.life, now = Date.now(), from = Math.max(lfLast, now - 10 * 60e3), today = isoDay(now);
  lfLast = now;
  if (U.push && U.push.on) { lifeBadge(); return; } // Push übernimmt
  for (const day of [today, addDays(today, 1), addDays(today, 2)]) for (const o of occs(day)) {
    if (!o.t.time || o.done) continue;
    for (const m of o.t.rem || []) { const at = occStart(o) - m * 60e3; if (at > from && at <= now) lfNotify(o.t.title, (m ? fmtRem(m, true) + ' bis zum Start · ' : 'Jetzt · ') + o.t.time + ' Uhr', o.k + ':' + m); }
  }
  if (L.plan.on && wdOf(today) === L.plan.day) {
    const at = parseDay(today) + hm(L.plan.time);
    if (at > from && at <= now && !gymTasks(addDays(monOf(today), 7)).length) lfNotify('Nächste Woche planen', 'Zeit, deine Gym-Zeiten für nächste Woche festzulegen.', 'plan-' + today);
  }
  lifeBadge();
}
function lifeBadge() { appBadge(); }
setInterval(lifeTick, 20000);

/* Ansicht */
const modeSw = cur => `<div class="msw" role="group" aria-label="Bereich">${[['gym', 'Gym', 'toGym'], ['sport', 'Sport', 'toSport'], ['life', 'Life', 'toLife']].map(([k, l, a]) => `<button data-a="${a}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
function renderLife() {
  const today = isoDay(Date.now());
  if (!U.lfWeek) U.lfWeek = monOf(today);
  const view = U.lfView || 'week', b0 = $('#lfBoard'), keep = b0 && U.lfShown === U.lfWeek ? b0.scrollLeft : null;
  let h = `<div class="top">${homeBtn()}<h1>Life</h1>${modeSw('life')}</div>
  <div class="segc lf-tabs" role="tablist" aria-label="Ansicht">${[['week', 'Woche'], ['tasks', 'Aufgaben'], ['settings', 'Einstellungen']].map(([k, l]) => `<button role="tab" data-a="lfView" data-v="${k}" aria-selected="${view === k}">${l}</button>`).join('')}</div>`;
  h += view === 'week' ? lifeWeek(today) : view === 'settings' ? lifeSettings(today) : lifeTasks(today);
  if (view !== 'settings') h += `<button class="lf-fab" data-a="lfNew" aria-label="Neue Aufgabe">${ico('plus')}</button>`;
  $('#app').innerHTML = h; $('#tabs').innerHTML = '';
  const b = $('#lfBoard');
  if (b) {
    const cols = b.children, step = cols.length > 1 ? cols[1].offsetLeft - cols[0].offsetLeft : 0;
    if (keep != null) b.scrollLeft = keep;
    else { const days = [...Array(7)].map((_, i) => addDays(U.lfWeek, i)); let i = days.indexOf(U.lfDay); if (i < 0) i = Math.max(0, days.indexOf(today)); b.scrollLeft = i * step; markDay(i); }
    let raf = 0;
    b.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => markDay(step ? Math.round(b.scrollLeft / step) : 0)); }, { passive: true });
    U.lfShown = U.lfWeek;
  } else U.lfShown = null;
  lifeBadge();
}
function markDay(i) {
  i = Math.max(0, Math.min(6, i));
  U.lfDay = addDays(U.lfWeek, i);
  document.querySelectorAll('.lf-days button').forEach((x, j) => x.setAttribute('aria-current', j === i ? 'true' : 'false'));
}
function lfCard(o) {
  const t = o.t, c = LCAT[t.cat] || LCAT.sonst, inCal = t.time && t.cal === calSig(t);
  const meta = [`<span>${esc(c[0])}</span>`];
  if (o.late) meta.unshift(`<span class="lf-late">Überfällig · ${esc(WD[wdOf(o.day)] + ' ' + dShort(o.day))}</span>`);
  if (t.kind === 'repeat') meta.push(`<span>${ico('rep')}${esc(repText(t))}</span>`);
  if (t.time && t.rem && t.rem.length) meta.push(`<span>${ico('bell')}${esc(fmtRem(t.rem[0], true))}${t.rem.length > 1 ? ' +' + (t.rem.length - 1) : ''}</span>`);
  if (inCal) meta.push(`<span title="Im Kalender">${ico('cal')}</span>`);
  return `<li class="lf-card${o.done ? ' done' : ''}" style="--c:${c[1]}"><button class="lf-chk" data-a="lfDone" data-k="${esc(o.k)}" aria-pressed="${o.done}" aria-label="${esc(t.title)} ${o.done ? 'wieder öffnen' : 'abhaken'}"><span>${ico('check')}</span></button>
    <button class="lf-body" data-a="lfOpen" data-k="${esc(o.k)}">${t.time ? `<span class="lf-time">${esc(t.time)}</span>` : ''}<b>${esc(t.title)}</b><span class="lf-meta">${meta.join('')}</span></button>${t.cat === 'train' && !o.done && o.day === isoDay(Date.now()) ? `<button class="lf-go" data-a="lfStart" data-k="${esc(o.k)}" aria-label="${esc(t.title)} starten">${ico('train')}<span>Start</span></button>` : ''}</li>`;
}
function lifeWeek(today) {
  const L = D.life, mon = U.lfWeek, days = [...Array(7)].map((_, i) => addDays(mon, i)), cur = monOf(today) === mon, next = addDays(monOf(today), 7);
  const per = days.map(d => occs(d)), all = per.flat(), done = all.filter(o => o.done).length;
  const late = cur ? overdue(today) : [];
  // Ring: in der aktuellen Woche der heutige Tag (inkl. Überfälligem), sonst die ganze Woche
  const ringList = cur ? [...late, ...per[days.indexOf(today)]] : all, rDone = ringList.filter(o => o.done).length, rTot = ringList.length;
  const pct = rTot ? rDone / rTot : 0, R = 27, C = 2 * Math.PI * R;
  const ringLbl = `${cur ? 'Heute' : 'Diese Woche'} ${rDone} von ${rTot} erledigt`;
  let sub;
  if (cur) {
    const open = rTot - rDone;
    const nx = [today, addDays(today, 1)].flatMap(d => occs(d)).filter(o => o.t.time && !o.done && occStart(o) > Date.now())[0];
    sub = `<b>${!rTot ? 'Heute nichts geplant' : open ? `Heute ${open} offen` : 'Heute alles erledigt'}</b><span class="lf-wkc">Woche: ${done} von ${all.length} erledigt</span><span>${nx ? `Als Nächstes: ${nx.day === today ? '' : 'morgen '}${esc(nx.t.time)} ${esc(nx.t.title)}` : 'Keine weiteren Termine heute'}</span>`;
  } else sub = `<b>${all.length} ${all.length === 1 ? 'Aufgabe' : 'Aufgaben'}</b><span>${done} erledigt</span>`;
  let h = `<div class="lf-wk"><button class="iconbtn" data-a="lfWeek" data-n="-1" aria-label="Vorherige Woche">${ico('prev')}</button>
    <div class="grow"><b>KW ${kwOf(mon)}${cur ? ' · diese Woche' : mon === next ? ' · nächste Woche' : ''}</b><span>${esc(wkRange(mon))}</span></div>
    ${cur ? '' : `<button class="btn ghost" data-a="lfWeek" data-n="0">Heute</button>`}<button class="iconbtn" data-a="lfWeek" data-n="1" aria-label="Nächste Woche">${ico('next')}</button></div>
  <section class="lf-hero"><div class="lf-ring" role="img" aria-label="${ringLbl}"><svg viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="${R}"/><circle class="fg" cx="32" cy="32" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct)).toFixed(1)}"/></svg><b>${rTot && rDone === rTot ? ico('check') : `${rDone}<small>/${rTot}</small>`}</b><i class="lf-rl">${cur ? 'Heute' : 'Woche'}</i></div><div class="lf-sum">${sub}</div></section>`;
  if (cur || mon === next) {
    const g = gymTasks(next), near = [5, 6, 0].includes(wdOf(today)) || wdOf(today) === L.plan.day;
    if (!g.length && (near || mon === next)) h += `<div class="lf-banner"><span class="ic">${ico('train')}</span><div class="grow"><b>Nächste Woche planen</b><div class="sm">Leg deine Gym-Zeiten für KW ${kwOf(next)} fest.</div></div><button class="btn pri" data-a="lfPlan" data-w="${next}">Planen</button></div>`;
    else if (g.length) h += `<button class="lf-line" data-a="lfPlan" data-w="${next}">${ico('train')}<span class="grow">KW ${kwOf(next)}: ${g.length} ${g.length === 1 ? 'Training' : 'Trainings'} geplant</span><span class="lnk">Ändern</span></button>`;
  }
  const pend = calPending();
  if (pend.n) h += `<div class="lf-banner teal"><span class="ic">${ico('cal')}</span><div class="grow"><b>${pend.n} ${pend.n === 1 ? 'Termin' : 'Termine'} noch nicht im Kalender</b><div class="sm">Damit dich das iPhone erinnert.</div></div><button class="btn" data-a="lfCal">Übernehmen</button></div>`;
  h += `<div class="lf-days" role="group" aria-label="Tage">${days.map((d, i) => { const n = per[i].length, o = per[i].filter(x => !x.done).length; return `<button data-a="lfGo" data-i="${i}" class="${d === today ? 'today' : ''}" aria-current="false"><span>${WD[wdOf(d)]}</span><b>${new Date(parseDay(d)).getDate()}</b><i class="${n ? o ? 'open' : 'ok' : ''}"></i><em class="lf-vh">${esc(dLong(d))}, ${n ? o + ' offen' : 'nichts geplant'}</em></button>`; }).join('')}</div>`;
  h += `<div class="lf-board" id="lfBoard">${days.map((d, i) => {
    const list = per[i], extra = d === today ? late : [], open = list.filter(o => !o.done).length;
    return `<section class="lf-col${d === today ? ' today' : ''}" aria-label="${esc(dLong(d))}"><header><b>${WLONG[wdOf(d)]}</b><span>${dShort(d)}</span>${d === today ? '<i class="lf-pill">Heute</i>' : ''}<em>${list.length ? `${list.length - open}/${list.length}` : ''}</em></header>
      ${list.length || extra.length ? `<ul class="lf-cards">${extra.map(lfCard).join('')}${list.map(lfCard).join('')}</ul>` : `<p class="lf-empty">Nichts geplant</p>`}
      <button class="lf-add" data-a="lfNew" data-d="${d}">${ico('plus')} Aufgabe</button></section>`;
  }).join('')}</div>`;
  return h;
}
function pushCard() {
  const P = U.push || {}, ready = pushReady(), perm = 'Notification' in window ? Notification.permission : 'none';
  let body, btn = '';
  if (P.on) {
    const last = P.synced ? new Date(P.synced).toLocaleString('de-CH', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–';
    body = `<b class="lf-on">${ico('check')} Aktiv auf diesem Gerät</b><div class="sm mut">Fittrack meldet sich zu jeder Erinnerung, auch wenn die App geschlossen ist. ${P.n != null ? `${P.n} ${P.n === 1 ? 'Erinnerung' : 'Erinnerungen'} für die nächsten ${PUSH_DAYS} Tage geplant · abgeglichen ${esc(last)}.` : ''}</div>${P.err ? `<p class="note lf-err" role="status">${esc(P.err)}</p>` : ''}`;
    btn = `<div class="lf-two"><button class="btn" data-a="lfPushTest">Test senden</button><button class="btn dng" data-a="lfPushOff">Ausschalten</button></div>`;
  } else {
    body = `<div class="sm mut">${!ready || perm === 'none' ? 'Verfügbar in der installierten App vom Home-Bildschirm (ab iOS 16.4).' : perm === 'denied' ? 'Mitteilungen sind aus. Einschalten unter iOS-Einstellungen → Mitteilungen → Fittrack.' : 'Erinnerungen und die Wochenplanung kommen als Mitteilung aufs iPhone, auch wenn Fittrack geschlossen ist.'}</div>${P.err ? `<p class="note lf-err" role="status">${esc(P.err)}</p>` : ''}`;
    btn = `<button class="btn pri blk lg" data-a="lfPushOn">${ico('bell')} Push einschalten</button>`;
  }
  const diag = [['Version', VERSION], ['Vom Home-Bildschirm', standalone() ? 'ja' : 'nein'], ['Push im Browser', ready ? 'ja' : 'nein'], ['Mitteilungen', { granted: 'erlaubt', denied: 'abgelehnt', default: 'noch nicht gefragt', none: 'nicht verfügbar' }[perm] || perm], ['Service Worker', U.swReg ? 'bereit' : 'nicht bereit'], ['Server-Abgleich', P.synced ? new Date(P.synced).toLocaleString('de-CH') : '–']];
  return `<section class="card sec lf-box"><div class="row"><span class="lf-ic ${P.on ? 'teal' : 'gray'}">${ico('bell')}</span><div class="grow"><b>Push-Mitteilungen</b>${body}</div></div>${btn}<details class="cal-help"><summary>Technische Details</summary><dl class="kv sm" style="margin-top:8px">${diag.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details></section>`;
}
function lfRow(t, sub) {
  const c = LCAT[t.cat] || LCAT.sonst;
  return `<li><button class="lf-row" data-a="lfEdit" data-id="${t.id}" style="--c:${c[1]}"><span class="lf-dot"></span><span class="grow"><b>${esc(t.title)}</b><span class="sm mut">${sub}</span></span>${t.time && t.cal === calSig(t) ? ico('cal', 'ico lf-in') : ''}${ico('chev', 'ico mut')}</button></li>`;
}
function lifeTasks(today) {
  const L = D.life, next = addDays(monOf(today), 7);
  const rep = L.tasks.filter(t => t.kind === 'repeat').sort((a, b) => a.title.localeCompare(b.title, 'de'));
  const once = L.tasks.filter(t => t.kind === 'once' && t.date >= today).sort((a, b) => (a.date + (a.time || '99')) < (b.date + (b.time || '99')) ? -1 : 1);
  const past = L.tasks.filter(t => t.kind === 'once' && t.date < today).length;
  const tline = t => [t.time ? t.time + ' Uhr' : 'ohne Uhrzeit', t.time && t.rem.length ? t.rem.map(m => fmtRem(m, true)).join(', ') : ''].filter(Boolean).join(' · ');
  const g = gymTasks(next);
  let h = `<button class="lf-line" data-a="lfPlan" data-w="${next}" style="margin-top:16px">${ico('train')}<span class="grow">${g.length ? `KW ${kwOf(next)}: ${g.length} ${g.length === 1 ? 'Training' : 'Trainings'} geplant` : `Trainings für KW ${kwOf(next)} planen`}</span><span class="lnk">${g.length ? 'Ändern' : 'Planen'}</span></button>`;
  h += `<div class="sec"><h2>Wiederkehrend</h2></div>${rep.length ? `<ul class="lf-list">${rep.map(t => lfRow(t, esc([repText(t), tline(t)].join(' · ')))).join('')}</ul>` : `<p class="note">Noch keine. Zum Beispiel «Geckos füttern» jeden Dienstag, Donnerstag und Samstag.</p>`}`;
  h += `<div class="sec"><h2>Einmalig</h2></div>${once.length ? `<ul class="lf-list">${once.map(t => lfRow(t, esc([(t.date === today ? 'Heute' : WD[wdOf(t.date)] + ' ' + dShort(t.date)), tline(t)].join(' · ')))).join('')}</ul>` : `<p class="note">Keine anstehenden Aufgaben.</p>`}
    ${past ? `<p class="xs mut" style="margin-top:8px">${past} vergangene ${past === 1 ? 'Aufgabe' : 'Aufgaben'} ausgeblendet. <button class="btn ghost" style="min-height:32px;padding:0 4px;font-size:13px" data-a="lfClean">Aufräumen</button></p>` : ''}`;
  h += `<div class="sec"><h2>Ideen</h2></div><div class="chips">${LIDEAS.map((x, i) => `<button class="chip" data-a="lfIdea" data-i="${i}">${esc(x.title)}</button>`).join('')}</div>`;
  return h;
}
function lifeSettings(today) {
  const L = D.life, next = addDays(monOf(today), 7), pend = calPending();
  const P = L.plan;
  let h = `<section class="card sec lf-box"><div class="row"><span class="lf-ic">${ico('train')}</span><div class="grow"><b>Wochenplanung</b><div class="sm mut">Erinnert dich, die Gym-Zeiten für die nächste Woche festzulegen.</div></div></div>
    <label class="lf-sw"><input type="checkbox" role="switch" data-c="lfPlanOn" ${P.on ? 'checked' : ''}><span class="grow"><b>Erinnerung</b><small>${P.on ? `Jeden ${WLONG[P.day]} um ${esc(P.time)} Uhr` : 'Aus'}</small></span></label>
    ${P.on ? `<div class="lf-two"><label class="field"><span>Tag</span><select class="inp" data-c="lfPlanDay">${WORDER.map(d => `<option value="${d}" ${d === P.day ? 'selected' : ''}>${WLONG[d]}</option>`).join('')}</select></label><label class="field"><span>Uhrzeit</span><input class="inp" type="time" data-c="lfPlanTime" value="${esc(P.time)}"></label></div>` : ''}</section>
  <button class="lf-line" data-a="appSet" style="margin-top:14px">${ico('bell')}<span class="grow">Push-Mitteilungen: ${U.push && U.push.on ? 'aktiv' : 'aus'}</span><span class="lnk">App-Einstellungen</span></button>
  <section class="card sec lf-box"><div class="row"><span class="lf-ic teal">${ico('cal')}</span><div class="grow"><b>Apple-Kalender</b><div class="sm mut">Aufgaben mit fixer Uhrzeit als Termine in den Kalender übernehmen.</div></div></div>
    <label class="lf-sw"><input type="checkbox" role="switch" data-c="lfCalAlarm" ${L.calAlarm !== false ? 'checked' : ''}><span class="grow"><b>Hinweise im Kalender</b><small>${L.calAlarm !== false ? 'Termine kommen mit Erinnerungen' : 'Nur die Termine, Erinnerungen kommen per Push'}</small></span></label>
    <p class="lf-stat">${pend.n ? `<b>${pend.n}</b> ${pend.n === 1 ? 'Termin ist' : 'Termine sind'} neu oder geändert` : `${ico('check')} Alles im Kalender`}</p>
    <div class="lf-two"><button class="btn pri" data-a="lfCal" ${pend.n ? '' : 'disabled'}>Übernehmen</button><button class="btn" data-a="lfCal" data-share="1" ${pend.n ? '' : 'disabled'}>Als Datei teilen</button></div>
    <details class="cal-help"><summary>So funktioniert es</summary><ol class="cal-steps sm"><li>Auf «Übernehmen» tippen. Das iPhone zeigt die Termine an.</li><li>«Alle hinzufügen» wählen und den Kalender aussuchen.</li><li>Öffnet sich nichts: «Als Datei teilen» → «In Dateien sichern», dann die Datei in der Dateien-App antippen.</li></ol>
    <p class="xs mut" style="margin:6px 0 0">Wiederkehrende Aufgaben wiederholen sich im Kalender von selbst. Änderst oder löschst du eine Aufgabe, die schon im Kalender steht, lösch den alten Eintrag dort von Hand.</p>
    <button class="btn ghost" style="min-height:36px;padding:0" data-a="lfCal" data-all="1">Alle Termine nochmals übernehmen</button></details></section>`;
  return h;
}

/* Formular: neue oder bestehende Aufgabe */
function lifeSheet(t, preset = {}) {
  const today = isoDay(Date.now()), v = t || { title: '', cat: 'sonst', kind: 'once', date: U.lfDay || today, days: [], every: 1, from: today, time: null, dur: 60, rem: [60], note: '', ...preset };
  const rems = [...REMS.map(r => r[0]), ...(v.rem || []).filter(m => !REMS.some(r => r[0] === m))];
  openSheet(() => `<div class="sh row"><h2 class="grow">${t ? 'Aufgabe bearbeiten' : 'Neue Aufgabe'}</h2><button class="btn ghost" data-a="sheetClose">Abbrechen</button></div>
  <form id="lifeForm" class="lf-form stack" ${t ? `data-id="${t.id}"` : ''} novalidate>
    <input class="inp big" name="title" value="${esc(v.title)}" placeholder="z. B. Geckos füttern" maxlength="80" autocomplete="off" enterkeyhint="done" aria-label="Titel">
    <fieldset><legend class="lab">Kategorie</legend><div class="ck">${Object.entries(LCAT).map(([k, c]) => `<label style="--c:${c[1]}"><input type="radio" name="cat" value="${k}" ${v.cat === k ? 'checked' : ''}><span><i class="cd"></i>${c[0]}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend class="lab">Wann</legend><div class="segc lf-kind">${[['once', 'Einmalig'], ['repeat', 'Wiederkehrend']].map(([k, l]) => `<label><input type="radio" name="kind" value="${k}" ${v.kind === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
    <label class="field l-once"><span>Datum</span><input class="inp" type="date" name="date" value="${esc(v.date || today)}"></label>
    <div class="l-rep stack"><fieldset><legend class="lab">An diesen Tagen</legend><div class="ck lf-wd">${WORDER.map(d => `<label><input type="checkbox" name="days" value="${d}" ${(v.days || []).includes(d) ? 'checked' : ''}><span>${WD[d]}</span></label>`).join('')}</div></fieldset>
      <div class="lf-two"><label class="field"><span>Rhythmus</span><select class="inp" name="every">${[1, 2, 3, 4].map(n => `<option value="${n}" ${(v.every || 1) === n ? 'selected' : ''}>${n === 1 ? 'Jede Woche' : `Alle ${n} Wochen`}</option>`).join('')}</select></label><label class="field"><span>Ab</span><input class="inp" type="date" name="from" value="${esc(v.from || today)}"></label></div></div>
    <label class="lf-sw"><input type="checkbox" role="switch" name="timed" ${v.time ? 'checked' : ''}><span class="grow"><b>Fixe Uhrzeit</b><small>Nur dann gibt es Erinnerungen und einen Kalendereintrag.</small></span></label>
    <div class="l-time stack"><div class="lf-two"><label class="field"><span>Uhrzeit</span><input class="inp" type="time" name="time" value="${esc(v.time || '18:00')}"></label><label class="field"><span>Dauer</span><select class="inp" name="dur">${[15, 30, 45, 60, 90, 120, 180].map(n => `<option value="${n}" ${(v.dur || 60) === n ? 'selected' : ''}>${n < 60 ? n + ' Min.' : (n / 60).toLocaleString('de-CH') + ' Std.'}</option>`).join('')}</select></label></div>
      <fieldset><legend class="lab">Erinnerungen <small>(mehrere möglich)</small></legend><div class="ck">${rems.map(m => `<label><input type="checkbox" name="rem" value="${m}" ${(v.rem || []).includes(m) ? 'checked' : ''}><span>${ico('bell')}${esc(fmtRem(m, true))}</span></label>`).join('')}</div></fieldset>
      <div class="lf-cust"><span class="lab" style="margin:0">Eigene:</span><input class="inp" type="number" inputmode="numeric" name="cval" min="1" max="999" placeholder="z. B. 45" aria-label="Eigene Erinnerung, Anzahl"><select class="inp" name="cunit" aria-label="Einheit"><option value="m">Min.</option><option value="h">Std.</option><option value="d">Tage</option></select><span class="sm mut">vorher</span></div></div>
    <p class="note l-notime" style="margin-top:8px">Ohne Uhrzeit erscheint die Aufgabe nur im Wochen-Board zum Abhaken.</p>
    <label class="field"><span>Notiz</span><textarea class="inp" name="note" rows="2" placeholder="optional">${esc(v.note || '')}</textarea></label>
    <button class="btn pri lg blk" type="submit">Speichern</button>
    ${t ? `<button class="btn lg blk dng" type="button" data-a="lfDel" data-id="${t.id}">Aufgabe löschen</button>` : ''}
  </form>`);
  if (!t && !preset.title) setTimeout(() => $('#lifeForm [name=title]')?.focus(), 60);
}
// Trainings einer Woche festlegen
function planSheet(mon) {
  const L = D.life, ex = gymTasks(mon), days = [...Array(7)].map((_, i) => addDays(mon, i)), today = isoDay(Date.now());
  const rem = (ex[0] && ex[0].rem) || L.gymRem || [60], dur = (ex[0] && ex[0].dur) || L.gymDur || 90;
  const pdays = D.plans.flatMap(p => p.days.map(d => ({ v: p.id + '|' + d.id, l: (D.plans.length > 1 ? p.name + ' · ' : '') + d.name })));
  const pd = (ex[0] && ex[0].pday) || L.gymDay || (pdays[0] && pdays[0].v) || '';
  openSheet(() => `<div class="sh row"><h2 class="grow">Trainings KW ${kwOf(mon)}</h2><button class="btn ghost" data-a="sheetClose">Abbrechen</button></div>
  <form id="planForm" class="lf-form stack" data-w="${mon}" novalidate>
    <p class="sm mut" style="margin:0">${esc(wkRange(mon))}. Tage antippen und Uhrzeit wählen.</p>
    <ul class="lf-plan">${days.map(d => { const e = ex.find(x => x.date === d), past = d < today; return `<li><label class="lf-pd"><input type="checkbox" name="on" value="${d}" ${e ? 'checked' : ''} ${past && !e ? 'disabled' : ''}><span><b>${WLONG[wdOf(d)]}</b><small>${dShort(d)}${past ? ' · vorbei' : ''}</small></span></label><input class="inp" type="time" name="t-${d}" value="${esc((e && e.time) || L.gymTime || '18:00')}" aria-label="Uhrzeit ${WLONG[wdOf(d)]}" ${past && !e ? 'disabled' : ''}></li>`; }).join('')}</ul>
    <div class="lf-two"><label class="field"><span>Trainingstag</span><select class="inp" name="pday">${pdays.map(o => `<option value="${esc(o.v)}" ${o.v === pd ? 'selected' : ''}>${esc(o.l)}</option>`).join('')}<option value="" ${pd ? '' : 'selected'}>Freies Training</option></select></label><label class="field"><span>Dauer</span><select class="inp" name="dur">${[45, 60, 75, 90, 120].map(n => `<option value="${n}" ${dur === n ? 'selected' : ''}>${n} Min.</option>`).join('')}</select></label></div>
    <fieldset><legend class="lab">Erinnerungen</legend><div class="ck">${REMS.map(([m]) => `<label><input type="checkbox" name="rem" value="${m}" ${rem.includes(m) ? 'checked' : ''}><span>${ico('bell')}${esc(fmtRem(m, true))}</span></label>`).join('')}</div></fieldset>
    <label class="tog acc"><input type="checkbox" name="cal" checked> Danach in den Kalender übernehmen</label>
    <button class="btn pri lg blk" type="submit">Speichern</button>
  </form>`);
}
// Einzelne Aufgabe an einem Tag
function occSheet(k) {
  const [id, day] = k.split('|'), L = D.life, t = L.tasks.find(x => x.id === id); if (!t) return;
  const c = LCAT[t.cat] || LCAT.sonst, today = isoDay(Date.now());
  openSheet(() => { const done = !!L.done[k]; return `<div class="sh row"><span class="lf-dot" style="--c:${c[1]};width:14px;height:14px"></span><h2 class="grow">${esc(t.title)}</h2><button class="btn ghost" data-a="sheetClose">Schliessen</button></div>
  <dl class="kv lf-kv"><dt>Tag</dt><dd>${esc(dLong(day))}</dd>${t.time ? `<dt>Zeit</dt><dd>${esc(t.time)} – ${esc(fmtTime(parseDay(day) + hm(t.time) + (t.dur || 60) * 60e3))} Uhr</dd>` : '<dt>Zeit</dt><dd>ohne Uhrzeit</dd>'}
    <dt>Kategorie</dt><dd>${esc(c[0])}</dd>${t.kind === 'repeat' ? `<dt>Wiederholung</dt><dd>${esc(repText(t))}</dd>` : ''}
    ${t.time ? `<dt>Erinnerungen</dt><dd>${t.rem.length ? esc(t.rem.map(m => fmtRem(m)).join(', ')) : 'keine'}</dd><dt>Kalender</dt><dd>${t.cal === calSig(t) ? 'übernommen' : t.cal ? 'geändert, noch nicht übernommen' : 'noch nicht übernommen'}</dd>` : ''}</dl>
  ${t.note ? `<p class="lf-note">${esc(t.note)}</p>` : ''}
  <div class="stack" style="margin-top:16px"><button class="btn lg blk ${done ? '' : 'pri'}" data-a="lfDone" data-k="${esc(k)}" data-close="1">${done ? 'Wieder öffnen' : `${ico('check')} Erledigt`}</button>
    ${t.cat === 'train' && day === today && !done ? `<button class="btn lg blk" data-a="lfStart" data-k="${esc(k)}">${ico('train')} ${esc(t.title)} starten</button>` : ''}
    ${t.kind === 'once' && !done ? `<div class="lf-two">${day !== today ? `<button class="btn" data-a="lfMove" data-id="${t.id}" data-d="${today}">Auf heute</button>` : ''}<button class="btn" data-a="lfMove" data-id="${t.id}" data-d="${addDays(day < today ? today : day, 1)}">Auf morgen</button></div>` : ''}
    ${t.kind === 'repeat' && !done ? `<button class="btn lg blk" data-a="lfSkip" data-k="${esc(k)}">Dieses Mal auslassen</button>` : ''}
    <button class="btn lg blk ghost" data-a="lfEdit" data-id="${t.id}">${ico('edit')} Bearbeiten</button></div>`; });
}
async function lifeSubmit(f) {
  const L = D.life, fd = new FormData(f), today = isoDay(Date.now());
  if (f.id === 'lifeForm') {
    const title = (fd.get('title') || '').trim(), kind = fd.get('kind') === 'repeat' ? 'repeat' : 'once', timed = !!fd.get('timed'), time = fd.get('time') || '';
    const days = fd.getAll('days').map(Number);
    if (!title) { toast('Bitte einen Titel eingeben'); $('#lifeForm [name=title]')?.focus(); return; }
    if (kind === 'repeat' && !days.length) { toast('Bitte mindestens einen Tag wählen'); return; }
    if (timed && !/^\d\d:\d\d$/.test(time)) { toast('Bitte eine Uhrzeit eingeben'); return; }
    let rem = fd.getAll('rem').map(Number);
    const cv = num(fd.get('cval'));
    if (timed && cv > 0) rem.push(Math.round(cv * { m: 1, h: 60, d: 1440 }[fd.get('cunit')] || cv));
    rem = [...new Set(rem)].filter(m => m >= 0 && m <= 14 * 1440).sort((a, b) => a - b).slice(0, 6);
    const v = { title, cat: LCAT[fd.get('cat')] ? fd.get('cat') : 'sonst', kind, date: kind === 'once' ? (fd.get('date') || today) : null, days: kind === 'repeat' ? days : [], every: kind === 'repeat' ? (+fd.get('every') || 1) : 1, from: kind === 'repeat' ? (fd.get('from') || today) : null, time: timed ? time : null, dur: timed ? (+fd.get('dur') || 60) : null, rem: timed ? rem : [], note: (fd.get('note') || '').trim() };
    const id = f.dataset.id;
    let t = id && L.tasks.find(x => x.id === id);
    if (!t) { t = { id: uid(), created: Date.now(), seq: 0 }; L.tasks.push(t); }
    Object.assign(t, v);
    if (t.gym && (kind !== 'once' || t.cat !== 'train')) delete t.gym;
    await save(); closeSheet();
    if (kind === 'once') { U.lfWeek = monOf(v.date); U.lfDay = v.date; }
    renderLife(); toast(id ? 'Aufgabe gespeichert' : 'Aufgabe erstellt'); return;
  }
  if (f.id === 'planForm') {
    const pday = fd.get('pday') || '', [pp, dd] = pday.split('|'), pobj = D.plans.find(x => x.id === pp), dobj = pobj && pobj.days.find(x => x.id === dd);
    const mon = f.dataset.w, on = fd.getAll('on'), title = dobj ? dobj.name : 'Training', dur = +fd.get('dur') || 90, rem = fd.getAll('rem').map(Number).sort((a, b) => a - b);
    for (const d of [...Array(7)].map((_, i) => addDays(mon, i))) {
      const e = gymTasks(mon).find(x => x.date === d), time = fd.get('t-' + d) || L.gymTime || '18:00';
      if (on.includes(d)) {
        const v = { title, cat: 'train', kind: 'once', date: d, days: [], every: 1, from: null, time, dur, rem, gym: true, pday: dobj ? pday : '' };
        if (e) Object.assign(e, v); else L.tasks.push({ id: uid(), created: Date.now(), seq: 0, note: '', ...v });
        L.gymTime = time;
      } else if (e) { L.tasks = L.tasks.filter(x => x !== e); delete L.done[e.id + '|' + d]; }
    }
    L.gymRem = rem; L.gymDur = dur; L.gymDay = pday;
    closeSheet(); U.lfWeek = mon; U.lfView = 'week'; U.lfDay = null;
    if (fd.get('cal') && calPending().n) await lifeCal(false); else await save();
    renderLife(); toast(on.length ? `${on.length} ${on.length === 1 ? 'Training' : 'Trainings'} für KW ${kwOf(mon)} geplant` : `Keine Trainings in KW ${kwOf(mon)}`);
  }
}
// Nach einem Training im Gym: geplantes Training von heute abhaken
function lifeGymDone(t) {
  if (!D.life) return;
  const day = isoDay(t), o = occs(day).find(x => x.t.cat === 'train' && !x.done);
  if (o) D.life.done[o.k] = Date.now();
}
function lifeToggle(k) {
  const L = D.life;
  if (L.done[k]) delete L.done[k]; else L.done[k] = Date.now();
  save();
}

/* ---------- Scheibenrechner ---------- */
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25, 0.5];
const PLATE_COL = { 25: '#c8102e', 20: '#1f4fa8', 15: '#e0b100', 10: '#2f8f3a', 5: '#f4f4f2', 2.5: '#26272b', 1.25: '#a7a9ac', 0.5: '#c9cacc' };
const PLATE_H = { 25: 100, 20: 92, 15: 82, 10: 72, 5: 56, 2.5: 46, 1.25: 38, 0.5: 32 };
// Grundgewicht (Stange oder Schlitten) oder null, wenn die Übung keine Scheiben nutzt
function plateBase(it) {
  const e = getEx(it.exId) || {}, dv = it.varId && it.varId !== 'std' ? getDev(it.varId) : null;
  if (dv && dv.plates) return +dv.base || 0;
  if (e.eq === 'lh') return +D.settings.plates.bar || 0;
  return null;
}
function plateCalc(w, base) {
  if (!(w > 0)) return null;
  let side = r2((w - base) / 2);
  if (side < 0) return { under: true, list: [], rest: 0 };
  const list = [];
  for (const p of (D.settings.plates.have || PLATES).slice().sort((a, b) => b - a)) while (side >= p - 1e-9) { list.push(p); side = r2(side - p); }
  return { list, rest: side };
}
function plateText(pc) {
  if (!pc) return 'Gewicht eingeben';
  if (pc.under) return 'Weniger als das Grundgewicht';
  const n = {}; for (const p of pc.list) n[p] = (n[p] || 0) + 1;
  const t = Object.keys(n).map(Number).sort((a, b) => b - a).map(p => (n[p] > 1 ? n[p] + '× ' : '') + fmtN(p)).join(' · ');
  return (t ? t + ' kg' : 'keine Scheiben') + (pc.rest > 0 ? ` (fehlt ${fmtN(pc.rest * 2)} kg)` : '');
}
function plateSheet() {
  const it = curItem(); if (!it) return '';
  const s = selSet(it) || draftOf(it), w = s.w, base = plateBase(it), pc = plateCalc(w, base), dv = it.varId && it.varId !== 'std' ? getDev(it.varId) : null;
  const plate = p => `<i style="--h:${PLATE_H[p] || 30}%;--c:${PLATE_COL[p] || '#999'}" class="${p === 5 || p === 0.5 || p === 1.25 ? 'lt' : ''}"><span>${fmtN(p)}</span></i>`;
  const side = pc && !pc.under ? pc.list : [];
  return `<div class="sh row"><h2 class="grow">Scheiben</h2><button class="btn ghost" data-a="sheetClose">Fertig</button></div>
  <p class="pl-tot"><b>${w > 0 ? fmtN(w) : '–'}</b> kg gesamt · Grundgewicht ${fmtN(base)} kg</p>
  <div class="plv" aria-hidden="true"><div class="pl-l">${side.slice().reverse().map(plate).join('')}</div><div class="pl-bar"></div><div class="pl-r">${side.map(plate).join('')}</div></div>
  <p class="pl-side" role="status"><span>Pro Seite</span><b>${esc(plateText(pc))}</b></p>
  ${dv && dv.plates ? `<p class="note">Grundgewicht des Geräts «${esc(devLabel(dv))}»: ${fmtN(base)} kg. Ändern unter Übungen → Geräte.</p>`
    : `<div class="field"><span>Stange</span><div class="segc" role="radiogroup" aria-label="Stangengewicht">${[20, 15, 10, 0].map(b => `<button role="radio" data-a="plateBar" data-v="${b}" aria-checked="${+D.settings.plates.bar === b}">${b ? b + ' kg' : 'ohne'}</button>`).join('')}</div></div>`}
  <p class="note" style="margin-top:12px">Verfügbare Scheiben stellst du unter Gym → Einstellungen ein.</p>`;
}

/* ---------- Sport: Resultate, Tabellen, Push vor Spielbeginn ---------- */
async function loadSportExtra(force) {
  if (!U.sportX) { try { U.sportX = await KV.get('sportx'); } catch (e) { } }
  if (!force && U.sportXAt && Date.now() - U.sportXAt < 10 * 60e3) return;
  try {
    const r = await fetch('sport/extra.json', { cache: 'no-cache' }); if (!r.ok) throw new Error();
    U.sportX = await r.json(); U.sportXAt = Date.now(); KV.set('sportx', U.sportX).catch(() => { });
  } catch (e) { }
  if (U.mode === 'sport' && (U.sportView === 'results' || U.sportView === 'tables')) renderSport();
  if (U.mode === 'app' && U.appView === 'review' && !U.sheet) render();
}
const HL = /SC Bern|Real Madrid/;
function sportResults() {
  const x = U.sportX, hide = D.settings.sportHide || [];
  if (!x) return `<div class="card empty sec">Resultate werden geladen …</div>`;
  const list = (x.results || []).filter(r => !hide.length || ![r.src, ...(r.also || [])].every(k => hide.includes(k)));
  if (!list.length) return `<div class="card empty sec">Keine Resultate in den letzten 7 Tagen.</div>`;
  let h = '', cur = '';
  for (const r of list) {
    const day = zhDay(r.start);
    if (day !== cur) { if (cur) h += '</ol>'; h += `<h3 class="sp-day">${esc(new Date(day + 'T12:00:00').toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' }))}</h3><ol class="sp-list">`; cur = day; }
    const tags = [r.src, ...(r.also || [])].filter((v, i, a) => SPORTS[v] && a.indexOf(v) === i).map(t => `<i class="sp-tag ${t}">${SPORTS[t][1]}</i>`).join('');
    if (r.podium) h += `<li class="sp-it rs"><div class="tx"><div class="t1">${esc(r.title)}</div><ol class="pod">${r.podium.map((p, i) => `<li><b>${i + 1}.</b> ${esc(p)}</li>`).join('')}</ol><div class="t2">${tags} Formel 1</div></div></li>`;
    else {
      const [a, b] = r.score.split(':');
      h += `<li class="sp-it rs"><div class="tx"><div class="rs-row"><span class="${r.win === 'h' ? 'w' : ''}${HL.test(r.home) ? ' me' : ''}">${esc(r.home)}</span><b class="sc">${esc(a)}<i>:</i>${esc(b)}</b><span class="${r.win === 'a' ? 'w' : ''}${HL.test(r.away) ? ' me' : ''}">${esc(r.away)}</span></div><div class="t2">${tags} ${esc(r.comp)}${r.note ? ' · ' + esc(r.note) : ''}</div></div></li>`;
    }
  }
  return h + '</ol><p class="xs mut" style="text-align:center;margin-top:14px">Letzte 7 Tage. Für Euro Hockey Tour und WM gibt es keine freie Resultat-Quelle.</p>';
}
function sportTables() {
  const x = U.sportX, k = U.sportTab || 'nl';
  const seg = `<div class="segc" role="tablist" aria-label="Tabelle" style="margin-top:14px">${[['nl', 'National League'], ['ucl', 'Champions League']].map(([v, l]) => `<button role="tab" data-a="sportTab" data-v="${v}" aria-selected="${k === v}">${l}</button>`).join('')}</div>`;
  if (!x || !x.tables || !x.tables[k]) return seg + `<div class="card empty sec">Tabelle wird geladen …</div>`;
  const t = x.tables[k], zone = p => k === 'nl' ? (p <= 6 ? 'z1' : p <= 10 ? 'z2' : 'z3') : (p <= 8 ? 'z1' : p <= 24 ? 'z2' : 'z3');
  const legend = k === 'nl' ? [['z1', 'Playoffs (1–6)'], ['z2', 'Play-in (7–10)']] : [['z1', 'Achtelfinal (1–8)'], ['z2', 'Playoffs (9–24)']];
  return seg + `<table class="tbl"><caption class="sr-cap">${esc(t.name)}</caption><thead><tr><th scope="col">#</th><th scope="col" class="tm">Team</th><th scope="col">Sp.</th><th scope="col">Diff.</th><th scope="col">Pkt.</th></tr></thead><tbody>${t.rows.map(r => `<tr class="${zone(r.pos)}${HL.test(r.team) ? ' me' : ''}"><td>${r.pos}</td><td class="tm">${esc(r.team)}</td><td>${r.gp}</td><td>${r.diff > 0 ? '+' + r.diff : r.diff}</td><td><b>${r.pts}</b></td></tr>`).join('')}</tbody></table>
  <p class="tbl-leg">${legend.map(([c, l]) => `<span><i class="${c}"></i>${l}</span>`).join('')}</p>
  <p class="xs mut" style="text-align:center">${esc(t.name)} · Stand ${esc(new Date(x.updated).toLocaleString('de-CH', { ...ZH, day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }))}</p>`;
}
function sportPushCard() {
  const P = D.settings.sportPush || { comps: [], lead: 30 }, on = U.push && U.push.on;
  return `<section class="sset"><h2>Push vor Spielbeginn</h2><div class="card stack">
    ${on ? `<p class="sm mut" style="margin:0">Fittrack meldet sich vor jedem Spiel der gewählten Wettbewerbe, auch wenn sich die Anspielzeit ändert.</p>
    <div class="ck">${Object.entries(SPORTS).map(([k, v]) => `<label><input type="checkbox" data-c="sportPush" data-k="${k}" ${P.comps.includes(k) ? 'checked' : ''}><span><i class="sp-tag ${k}">${v[1]}</i>${esc(v[0])}</span></label>`).join('')}</div>
    <label class="field"><span>Wann</span><select class="inp" data-c="sportLead">${[[5, '5 Min.'], [15, '15 Min.'], [30, '30 Min.'], [60, '1 Std.'], [120, '2 Std.']].map(([m, l]) => `<option value="${m}" ${P.lead === m ? 'selected' : ''}>${l} vor Beginn</option>`).join('')}</select></label>`
    : `<p class="sm mut" style="margin:0">Dafür müssen Push-Mitteilungen eingeschaltet sein.</p><button class="lf-line" data-a="appSet" style="margin:0">${ico('bell')}<span class="grow">Push-Mitteilungen</span><span class="lnk">Einschalten</span></button>`}
  </div></section>`;
}

/* ---------- Automatische Sicherung (verschlüsselt auf dem eigenen Server) ---------- */
const B32 = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => [...crypto.getRandomValues(new Uint8Array(20))].map(b => B32[b % B32.length]).join('').replace(/(.{5})(?=.)/g, '$1-');
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{5})(?=.)/g, '$1-');
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const b64 = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function bkKeys(code) {
  const c = normCode(code), enc = new TextEncoder();
  const bid = hex(await crypto.subtle.digest('SHA-256', enc.encode('fittrack-backup-id:' + c))).slice(0, 32);
  const base = await crypto.subtle.importKey('raw', enc.encode(c), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('fittrack-backup-v1'), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { bid, key };
}
async function zip(bytes, dir) {
  if (typeof CompressionStream === 'undefined') return null;
  const s = new Blob([bytes]).stream().pipeThrough(dir ? new CompressionStream('gzip') : new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
const bkPayload = () => JSON.stringify({ app: 'fittrack', v: 1, exported: new Date().toISOString(), data: D, photos: U.photos });
let bkT = 0, bkBusy = false;
const backupSoon = () => { if (U.bk && U.bk.on) { clearTimeout(bkT); bkT = setTimeout(() => backupRun(), 8000); } };
async function backupRun(force) {
  const B = U.bk; if (!B || !B.on || bkBusy || !D) return;
  const json = bkPayload(), h = hashStr(json), today = isoDay(Date.now());
  if (!force && B.hash === h && B.day === today) return;
  if (!force && B.day === today && Date.now() - (B.at || 0) < 30 * 60e3) { clearTimeout(bkT); bkT = setTimeout(() => backupRun(), 30 * 60e3 - (Date.now() - (B.at || 0))); return; }
  bkBusy = true;
  try {
    const { bid, key } = await bkKeys(B.code);
    let bytes = new TextEncoder().encode(json), z = false;
    const zz = await zip(bytes, true).catch(() => null); if (zz) { bytes = zz; z = true; }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
    const r = await fetch(PUSH_API + '/backup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bid, day: today, data: b64(ct), iv: b64(iv), z, v: 1 }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    Object.assign(B, { hash: h, day: today, at: Date.now(), err: null });
  } catch (e) { B.err = navigator.onLine ? 'Sicherung fehlgeschlagen (' + (e.message || e) + '). Wird wiederholt.' : 'Offline. Die Sicherung wird nachgeholt.'; }
  bkBusy = false;
  await KV.set('backup', B);
  if (U.mode === 'app' && U.appView === 'settings' && !U.sheet) render();
}
async function backupList(code) {
  const { bid } = await bkKeys(code);
  const r = await fetch(PUSH_API + '/backups', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bid }) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return (await r.json()).list || [];
}
async function backupFetch(code, day) {
  const { bid, key } = await bkKeys(code);
  const r = await fetch(PUSH_API + '/restore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bid, day }) });
  if (!r.ok) throw new Error(r.status === 404 ? 'Sicherung nicht gefunden' : 'HTTP ' + r.status);
  const o = await r.json();
  let bytes;
  try { bytes = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.data))); } catch (e) { throw new Error('Code passt nicht zu dieser Sicherung'); }
  if (o.z) bytes = await zip(bytes, false);
  return JSON.parse(new TextDecoder().decode(bytes));
}
function backupCard() {
  const B = U.bk || {};
  if (!B.on) return `<div class="card stack"><div class="row" style="align-items:flex-start"><span class="lf-ic teal">${ico('db')}</span><div class="grow"><b>Automatische Sicherung</b><div class="sm mut">Einmal täglich, verschlüsselt auf deinem Fittrack-Server. Behalten werden die letzten 7 Tage. Ohne deinen Code kann niemand die Daten lesen, auch der Server nicht.</div></div></div>
    <button class="btn pri blk lg" data-a="bkOn">Automatische Sicherung einschalten</button>
    <button class="btn blk" data-a="bkRestore">Mit Code wiederherstellen</button></div>`;
  const last = B.at ? new Date(B.at).toLocaleString('de-CH', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'noch keine';
  return `<div class="card stack"><div class="row" style="align-items:flex-start"><span class="lf-ic teal">${ico('db')}</span><div class="grow"><b class="lf-on">${ico('check')} Automatische Sicherung aktiv</b><div class="sm mut">Letzte Sicherung: ${esc(last)} · täglich, 7 Tage aufbewahrt</div>${B.err ? `<p class="note lf-err" role="status">${esc(B.err)}</p>` : ''}</div></div>
    <div class="bk-code"><span>Dein Wiederherstellungs-Code</span><b>${esc(B.code)}</b><small>Bewahre ihn ausserhalb von Fittrack auf, z. B. in Notizen oder im Passwort-Manager. Ohne Code lässt sich nichts wiederherstellen.</small></div>
    <div class="lf-two"><button class="btn" data-a="bkCopy">Code kopieren</button><button class="btn" data-a="bkNow">Jetzt sichern</button></div>
    <button class="btn blk" data-a="bkRestore">Sicherung wiederherstellen</button>
    <button class="btn blk ghost dng" data-a="bkOff">Ausschalten</button></div>`;
}
function restoreSheet() {
  const R = U.bkR || {};
  return `<div class="sh row"><h2 class="grow">Wiederherstellen</h2><button class="btn ghost" data-a="sheetClose">Abbrechen</button></div>
  <form id="bkForm" class="stack" novalidate><label class="field"><span>Wiederherstellungs-Code</span><input class="inp big" name="code" value="${esc(R.code || (U.bk && U.bk.code) || '')}" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
  <button class="btn pri blk lg" type="submit">${R.busy ? 'Suche …' : 'Sicherungen suchen'}</button></form>
  ${R.err ? `<p class="note lf-err" role="status">${esc(R.err)}</p>` : ''}
  ${R.list ? (R.list.length ? `<ul class="lf-list sec">${R.list.map(b => `<li><button class="lf-row" data-a="bkPick" data-d="${b.day}" style="--c:var(--teal)"><span class="lf-dot"></span><span class="grow"><b>${esc(dLong(b.day))}</b><span class="sm mut">${b.at ? 'gesichert um ' + fmtTime(b.at) + ' · ' : ''}${fmtN((b.size || 0) / 1.37 / 1024, 0)} KB</span></span>${ico('chev', 'ico mut')}</button></li>`).join('')}</ul>` : `<p class="note sec">Keine Sicherungen zu diesem Code gefunden.</p>`) : ''}`;
}

/* ---------- Wochenrückblick ---------- */
function reviewWeek() { const t = isoDay(Date.now()), wd = wdOf(t); return wd === 1 || wd === 2 ? addDays(monOf(t), -7) : monOf(t); }
function renderReview() {
  const mon = U.rvWeek || reviewWeek(), end = addDays(mon, 7), t0 = parseDay(mon), t1 = parseDay(end), today = isoDay(Date.now());
  const ss = D.sessions.filter(s => s.start >= t0 && s.start < t1), goal = D.settings.weekGoal || 3;
  const dur = ss.reduce((a, s) => a + ((s.end || s.start) - s.start), 0);
  const sets = ss.flatMap(s => s.items.flatMap(it => it.sets.filter(x => x.done !== false).map(x => ({ ...x, exId: it.exId }))));
  const vol = sets.reduce((a, x) => a + (x.w > 0 && x.r > 0 ? x.w * x.r : 0), 0);
  const prs = ss.flatMap(s => s.items.flatMap(it => it.sets.filter(x => x.pr).map(x => ({ ex: exName(it.exId), w: x.w, r: x.r })))).slice(0, 5);
  const ws = D.weights.filter(w => w.t >= t0 && w.t < t1), prevW = D.weights.filter(w => w.t < t0).slice(-1)[0];
  const lastW = ws.slice(-1)[0], dW = lastW && prevW ? r2(lastW.kg - prevW.kg) : null;
  const days = [...Array(7)].map((_, i) => addDays(mon, i)), occ = days.flatMap(d => occs(d)).filter(o => o.day <= today);
  const ldone = occ.filter(o => o.done).length;
  const res = U.sportX ? (U.sportX.results || []).filter(r => { const d = zhDay(r.start); return d >= mon && d < end && (r.src === 'scb' || r.src === 'rma' || (r.also || []).includes('rma')); }) : [];
  const nextMon = addDays(mon, 7), nx = (U.sport && U.sport.events || []).filter(e => { const d = e.allDay ? e.start : zhDay(e.start); return d >= nextMon && d < addDays(nextMon, 7) && !sportHidden(e); }).slice(0, 6);
  const gym = gymTasks(nextMon);
  const kpi = (v, l) => `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div></div>`;
  const cur = mon === monOf(today);
  return `<div class="top"><button class="iconbtn" data-a="home" aria-label="Zurück zur Startseite">${ico('back')}</button><div class="ttl">Wochenrückblick</div><span style="width:44px"></span></div>
  <div class="lf-wk" style="margin-top:0"><button class="iconbtn" data-a="rvWeek" data-n="-1" aria-label="Vorherige Woche">${ico('prev')}</button><div class="grow"><b>KW ${kwOf(mon)}${cur ? ' · diese Woche' : ''}</b><span>${esc(wkRange(mon))}</span></div><button class="iconbtn" data-a="rvWeek" data-n="1" aria-label="Nächste Woche" ${mon >= monOf(today) ? 'disabled' : ''}>${ico('next')}</button></div>
  <section class="rv sec"><h2>${ico('train')} Gym</h2>
    <div class="rv-goal"><span class="wg-dots" aria-hidden="true">${Array.from({ length: Math.max(goal, ss.length) }, (_, i) => `<i class="${i < ss.length ? 'on' : ''}"></i>`).join('')}</span><b>${ss.length} von ${goal} Trainings</b>${ss.length >= goal ? '<span class="badge acc">Ziel erreicht</span>' : ''}</div>
    <div class="kpis">${kpi(ss.length ? fmtHM(dur) : '–', 'Trainingszeit')}${kpi(vol ? fmtN(vol / 1000, 1) + ' t' : '–', 'Volumen')}${kpi(prs.length ? prs.length : '0', 'Bestleistungen')}${kpi(dW == null ? (lastW ? fmtN(lastW.kg, 1) + ' kg' : '–') : (dW > 0 ? '+' : '') + fmtN(dW, 1) + ' kg', dW == null ? 'Körpergewicht' : 'Gewicht zur Vorwoche')}</div>
    ${prs.length ? `<ul class="rv-list">${prs.map(p => `<li><i class="prb">PR</i> ${esc(p.ex)} · ${fmtN(p.w)} kg × ${p.r}</li>`).join('')}</ul>` : ''}</section>
  <section class="rv sec"><h2>${ico('life')} Life</h2>
    <div class="kpis">${kpi(occ.length ? ldone + ' / ' + occ.length : '–', 'Aufgaben erledigt')}${kpi(occ.length ? Math.round(ldone / occ.length * 100) + ' %' : '–', 'Quote')}</div>
    ${occ.length - ldone ? `<p class="sm mut">${occ.length - ldone} ${occ.length - ldone === 1 ? 'Aufgabe blieb' : 'Aufgaben blieben'} offen.</p>` : ''}</section>
  <section class="rv sec"><h2>${ico('sport')} Sport</h2>
    ${res.length ? `<ul class="rv-list">${res.map(r => `<li><b>${esc(r.home)} ${esc(r.score)} ${esc(r.away)}</b>${r.note ? ' ' + esc(r.note) : ''}</li>`).join('')}</ul>` : `<p class="sm mut">Keine Resultate von SC Bern oder Real Madrid in dieser Woche.</p>`}
    ${nx.length ? `<h3 class="rv-h">Nächste Woche</h3><ul class="rv-list">${nx.map(e => `<li>${esc((e.allDay ? new Date(e.start + 'T12:00') : new Date(e.start)).toLocaleDateString('de-CH', { ...ZH, weekday: 'short' }))} ${e.allDay || e.tbd ? '' : esc(new Date(e.start).toLocaleTimeString('de-CH', { ...ZH, hour: '2-digit', minute: '2-digit' }))} · ${esc(e.title)}</li>`).join('')}</ul>` : ''}</section>
  <section class="rv sec"><h2>${ico('cal')} Nächste Woche</h2>
    ${gym.length ? `<p class="sm" style="margin:0 0 10px">${gym.length} ${gym.length === 1 ? 'Training' : 'Trainings'} geplant: ${gym.sort((a, b) => a.date < b.date ? -1 : 1).map(t => WD[wdOf(t.date)] + ' ' + t.time).join(', ')}</p><button class="btn blk" data-a="rvPlan" data-w="${nextMon}">Ändern</button>`
    : `<p class="sm mut" style="margin:0 0 10px">Noch keine Trainings für KW ${kwOf(nextMon)} geplant.</p><button class="btn pri blk lg" data-a="rvPlan" data-w="${nextMon}">Gym-Zeiten planen</button>`}</section>`;
}

/* ---------- Ansicht: Training / Pläne ---------- */
const VIEWS = {};
VIEWS.training = () => {
  const a = D.active;
  let h = '';
  if (a) h += `<button class="live" data-a="openWork"><div class="grow"><div class="sm" style="opacity:.85;font-weight:600">Training läuft · ${esc(a.name)}</div><b data-tm>${fmtClock(Date.now() - a.start)}</b></div><span class="btn" style="background:rgba(255,255,255,.2);color:inherit">Fortsetzen</span></button>`;
  const wp = weighPending();
  if (wp && !a) h += `<div class="weighcard"><div class="grow"><b>Gewicht nach dem Training</b><div class="sm mut">Für «${esc(wp.name)}» von ${fmtTime(wp.end)} Uhr. Trag es ein, sobald du auf der Waage warst.</div></div><div class="wc-b"><button class="btn pri" data-a="weigh" data-sid="${wp.id}">Eintragen</button><button class="btn ghost" data-a="weighSkip" data-sid="${wp.id}">Heute nicht</button></div></div>`;
  { const wk = weekStats(); h += `<button class="weekline" data-a="tab" data-t="dashboard"><span class="wg-dots" aria-hidden="true">${Array.from({ length: Math.max(wk.goal, wk.now) }, (_, i) => `<i class="${i < wk.now ? 'on' : ''}"></i>`).join('')}</span><span>Diese Woche <b>${wk.now} / ${wk.goal}</b> Trainings${wk.streak ? ` · ${wk.streak} ${wk.streak === 1 ? 'Woche' : 'Wochen'} in Folge` : ''}</span></button>`; }
  if (!D.plans.length) h += `<div class="card empty">Noch kein Plan. Erstelle einen Plan mit Trainingstagen wie «Oberkörper A».</div>`;
  for (const p of D.plans) {
    h += `<div class="plan"><div class="sh"><h2>${esc(p.name)}</h2><button class="btn ghost" data-a="editPlan" data-id="${p.id}">Bearbeiten</button></div>`;
    if (!p.days.length) h += `<p class="note">Noch keine Trainingstage.</p>`;
    for (const d of p.days) {
      const names = d.items.slice(0, 3).map(i => exName(i.exId)).join(', ') + (d.items.length > 3 ? ' …' : '');
      h += `<div class="day"><div class="tx"><h3>${esc(d.name)}</h3><div class="sm mut">${d.items.length} Übungen${names ? ' · ' + esc(names) : ''}</div></div><button class="btn pri" data-a="start" data-p="${p.id}" data-d="${d.id}" aria-label="Training ${esc(d.name)} starten">Starten</button></div>`;
    }
    h += `</div>`;
  }
  h += `<div class="stack sec"><button class="btn blk lg" data-a="newPlan">${ico('plus')} Neuer Plan</button><button class="btn blk lg ghost" data-a="startFree">Freies Training ohne Plan starten</button></div>`;
  return { title: 'Training', right: modeSw('gym'), html: h };
};

VIEWS.plan = ({ id }) => {
  const p = D.plans.find(x => x.id === id);
  if (!p) return { title: 'Plan', html: '<div class="empty">Plan nicht gefunden.</div>' };
  const P = `data-p="${p.id}"`;
  let h = `<label class="field"><span>Name des Plans</span><input class="inp big" data-c="planName" data-id="${p.id}" value="${esc(p.name)}" autocomplete="off" enterkeyhint="done"></label>`;
  p.days.forEach((d, di) => {
    const D_ = `${P} data-d="${d.id}"`;
    const totalSets = d.items.reduce((n, i) => n + (i.sets || 0), 0);
    h += `<section class="pday"><label class="field"><span>Trainingstag ${p.days.length > 1 ? di + 1 : ''}</span><input class="inp big" data-c="dayName" ${D_} value="${esc(d.name)}" autocomplete="off" enterkeyhint="done"></label>
      <p class="sm mut" style="margin:8px 2px 12px">${d.items.length} Übungen · ${totalSets} Arbeitssätze</p><ol class="pits">`;
    d.items.forEach((it, ii) => {
      const I = `${D_} data-i="${it.id}"`, vids = varIds(it.exId), x = getEx(it.exId) || {};
      h += `<li class="pit"><div class="pit-top"><span class="pno">${ii + 1}</span>${thumb(it.exId)}<div class="tx"><div class="t1">${esc(exName(it.exId))}</div>${vids.length > 1 ? '' : `<div class="t2">${esc(it.varId !== 'std' ? varLabel(it.varId) : EQUIP[x.eq] || '')}</div>`}</div></div>
        ${vids.length > 1 ? `<label class="vsel"><span class="sr">Gerät</span><select data-c="itemVar" ${I}>${vids.map(v => `<option value="${v}" ${v === it.varId ? 'selected' : ''}>${esc(varLabel(v))}</option>`).join('')}</select>${ico('down', 'ico vsel-i')}</label>` : ''}
        <div class="pit-num">
          <div class="nf"><span class="nl">Sätze</span><div class="mini"><button data-a="itemStep" ${I} data-k="sets" data-n="-1" aria-label="Ein Satz weniger" ${(it.sets || 1) <= 1 ? 'disabled' : ''}>−</button><b>${it.sets ?? '–'}</b><button data-a="itemStep" ${I} data-k="sets" data-n="1" aria-label="Ein Satz mehr">+</button></div></div>
          <div class="nf"><span class="nl">Wiederholungen</span><div class="rng"><input inputmode="numeric" data-c="itemNum" data-k="rmin" ${I} value="${it.rmin ?? ''}" placeholder="–" aria-label="Wiederholungen von"><span>bis</span><input inputmode="numeric" data-c="itemNum" data-k="rmax" ${I} value="${it.rmax ?? ''}" placeholder="–" aria-label="Wiederholungen bis"></div></div>
        </div>
        <div class="pit-rest"><span class="nl">Pause zwischen Sätzen</span><div class="mini"><button data-a="itemStep" ${I} data-k="rest" data-n="-1" aria-label="15 Sekunden kürzer">−</button><b>${fmtRest(it.rest || restDefault(it.exId))}</b><button data-a="itemStep" ${I} data-k="rest" data-n="1" aria-label="15 Sekunden länger">+</button></div></div>
        <label class="pit-note"><span class="nl">Hinweis</span><input class="inp" data-c="itemNote" ${I} value="${esc(it.note || '')}" placeholder="optional, z. B. langsam ablassen" autocomplete="off" enterkeyhint="done"></label>
        <div class="pit-act"><button class="act" data-a="itemMove" ${I} data-dir="-1" ${ii === 0 ? 'disabled' : ''}>${ico('up')}<span>Hoch</span></button><button class="act" data-a="itemMove" ${I} data-dir="1" ${ii === d.items.length - 1 ? 'disabled' : ''}>${ico('down')}<span>Runter</span></button><button class="act" data-a="itemReplace" ${I}>${ico('swap')}<span>Ersetzen</span></button><button class="act dng" data-a="itemDel" ${I}>${ico('x')}<span>Entfernen</span></button></div></li>`;
    });
    h += `</ol>${d.items.length ? '' : '<div class="card empty">Noch keine Übungen. Füge die erste hinzu.</div>'}
      <div class="stack" style="margin-top:12px"><button class="btn blk lg" data-a="itemAdd" ${D_}>${ico('plus')} Übung hinzufügen</button><button class="btn pri blk lg" data-a="start" ${D_}>«${esc(d.name)}» starten</button></div>
      <div class="dayops"><span class="xs mut">Trainingstag</span>${p.days.length > 1 ? `<button class="btn ghost" data-a="dayMove" ${D_} data-dir="-1" ${di === 0 ? 'disabled' : ''}>Nach vorne</button><button class="btn ghost" data-a="dayMove" ${D_} data-dir="1" ${di === p.days.length - 1 ? 'disabled' : ''}>Nach hinten</button>` : ''}<button class="btn ghost dng" data-a="dayDel" ${D_}>Löschen</button></div></section>`;
  });
  h += `<div class="stack sec"><button class="btn blk lg" data-a="dayAdd" ${P}>${ico('plus')} Weiteren Trainingstag hinzufügen</button><button class="btn blk ghost dng" data-a="planDel" ${P}>Ganzen Plan löschen</button></div><p class="note" style="text-align:center">Änderungen werden automatisch gespeichert. Vergangene Trainings bleiben unverändert.</p>`;
  return { title: p.name || 'Plan', html: h };
};

/* ---------- Bibliothek ---------- */
function filterEx(q, g, e) {
  q = (q || '').trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  const out = [];
  for (const x of allEx()) {
    if ((g && x.g !== g) || (e && x.eq !== e)) continue;
    if (!terms.length) { out.push([0, x]); continue; }
    const name = x.n.toLowerCase(), en = (x.en || '').toLowerCase();
    const devs = devsOf(x.id).map(d => (devLabel(d) + ' ' + d.name + ' ' + (d.number || '') + ' ' + (d.note || '')).toLowerCase()).join(' ');
    const rest = ((x.m || '') + ' ' + GROUPS[x.g] + ' ' + EQUIP[x.eq]).toLowerCase();
    let score = 0, ok = true;
    for (const t of terms) {
      const sc = name.startsWith(t) || name.includes(' ' + t) ? 100 : name.includes(t) ? 70 : devs.includes(t) ? 60 : en.includes(t) ? 50 : rest.includes(t) ? 10 : 0;
      if (!sc) { ok = false; break; }
      score += sc;
    }
    if (ok) out.push([score, x]);
  }
  return out.sort((a, b) => b[0] - a[0] || a[1].n.localeCompare(b[1].n, 'de')).map(r => r[1]);
}
function exRow(x, act) {
  const ds = devsOf(x.id);
  const dv = ds.length ? ds.map(d => d.brand === 'Gym80' ? 'Gym80 ' + (d.number || '') : d.brand).join(' · ') : EQUIP[x.eq];
  return `<button class="li" data-a="${act}" data-id="${x.id}">${thumb(x.id)}<div class="tx"><div class="t1">${esc(x.n)}</div><div class="t2 one">${esc(GROUPS[x.g] || '')} · ${esc(dv)}</div></div>${ico('chev', 'ico chev')}</button>`;
}
function filterBar(st, prefix) {
  return `<div class="search"><svg class="ico" viewBox="0 0 24 24">${ICO.search}</svg><input class="inp" type="search" data-c="${prefix}q" value="${esc(st.q)}" placeholder="Suchen, z. B. «Latzug», «lateral raise», «D1»" autocomplete="off" enterkeyhint="search" aria-label="Übungen suchen"></div>
  <div class="flt"><div class="chips" style="margin-top:10px" role="group" aria-label="Muskelgruppe"><button class="chip" data-a="${prefix}g" data-v="" aria-pressed="${!st.g}">Alle Muskeln</button>${Object.entries(GROUPS).map(([k, l]) => `<button class="chip" data-a="${prefix}g" data-v="${k}" aria-pressed="${st.g === k}">${l}</button>`).join('')}</div>
  <div class="chips" role="group" aria-label="Gerät"><button class="chip" data-a="${prefix}e" data-v="" aria-pressed="${!st.e}">Alle Geräte</button>${Object.entries(EQUIP).map(([k, l]) => `<button class="chip" data-a="${prefix}e" data-v="${k}" aria-pressed="${st.e === k}">${l}</button>`).join('')}</div></div>`;
}
function libList(st, act) {
  const r = filterEx(st.q, st.g, st.e);
  return `<p class="xs mut" style="margin:8px 2px">${r.length} Übungen</p>` + (r.length ? `<div class="list">${r.map(x => exRow(x, act)).join('')}</div>` : `<div class="card empty">Keine Übung gefunden.</div>`);
}
VIEWS.uebungen = () => ({
  title: 'Übungen',
  right: `<button class="btn ghost" data-a="devices">Geräte</button>`,
  html: filterBar(U.lib, 'lib') + `<button class="btn blk" style="margin-top:8px" data-a="exNew">${ico('plus')} Eigene Übung</button><div id="libList">${libList(U.lib, 'exOpen')}</div>`
});

function pickExercise(title, cb) {
  U.pick = { q: '', g: '', e: '', cb };
  openSheet(() => `<div class="pkhead"><div class="sh"><h2>${esc(title)}</h2><button class="btn ghost" data-a="sheetClose">Schliessen</button></div>${filterBar(U.pick, 'pk')}</div><div id="pkList" class="pklist">${libList(U.pick, 'pkSel')}</div>`, { full: true });
}

VIEWS.exercise = ({ id }) => {
  const x = getEx(id);
  if (!x) return { title: 'Übung', html: '<div class="empty">Übung nicht gefunden.</div>' };
  const ds = devsOf(id);
  let h = photoHTML(media(id), 'photo', x.n);
  h += `<div class="sec" style="margin-top:14px"><h1 style="font-size:26px">${esc(x.n)}</h1><div class="row wrap" style="gap:6px;margin-top:8px"><span class="badge acc">${esc(GROUPS[x.g] || '')}</span><span class="badge">${esc(EQUIP[x.eq] || '')}</span>${perHand(x) ? '<span class="badge">kg pro Hantel</span>' : ''}${x.uni ? '<span class="badge">einseitig</span>' : ''}</div>
    <dl class="kv" style="margin-top:14px"><dt>Muskeln</dt><dd>${esc(x.m || '–')}</dd><dt>Englisch</dt><dd>${esc(x.en || '–')}</dd></dl>
    ${x.c ? `<p style="margin:12px 0 0">${esc(x.c)}</p>` : ''}</div>`;
  h += `<div class="sec"><div class="sh"><h2>Geräte</h2><button class="btn ghost" data-a="devNew" data-ex="${id}">${ico('plus')} Gerät</button></div>`;
  h += ds.length ? `<div class="list">${ds.map(d => devRow(d)).join('')}</div><p class="note">Im Training wechselst du mit einem Tipp zwischen diesen Geräten. Jedes Gerät hat seinen eigenen Gewichtsverlauf.</p>` : `<p class="note">Kein bestimmtes Gerät verknüpft.</p>`;
  h += `</div>`;
  // Auswertung
  const pr = progressOf(D.sessions).filter(p => p.exId === id);
  h += `<div class="sec"><h2>Kraftentwicklung</h2>`;
  if (!pr.length) h += `<div class="card empty">Noch keine Sätze erfasst.</div>`;
  else {
    const sel = pr.find(p => p.k === U.exKey[id]) || pr.sort((a, b) => (b.ses.at(-1)?.t || 0) - (a.ses.at(-1)?.t || 0))[0];
    h += `<div class="chips" style="margin-bottom:8px">${pr.map(p => `<button class="chip" data-a="exKey" data-ex="${id}" data-k="${esc(p.k)}" aria-pressed="${p.k === sel.k}">${esc(varLabel(p.varId))} · ${p.h ? 'H +' + p.p + ' %' : 'Normal'}</button>`).join('')}</div>`;
    if (sel.ses.length >= 2) { U.charts['ex'] = { pts: sel.ses.map(s => ({ t: s.t, v: s.e })), unit: 'kg', label: 'Geschätzte Maximalkraft je Einheit: ' + sel.ses.map(s => fmtDate(s.t, false) + ' ' + fmtN(s.e, 1) + ' kg').join(', ') }; h += `<div class="card"><div class="xs mut" style="font-weight:600">Geschätzte Maximalkraft (e1RM, Epley) je Einheit${sel.h ? ' · Basisgewicht' : ''}</div><div class="fig" data-ch="ex"></div></div>`; }
    else h += `<div class="card empty">Noch zu wenig Daten für einen Verlauf (mind. 2 Einheiten mit 1–12 Wdh).</div>`;
    const all = D.sessions.flatMap(s => s.items.filter(it => it.exId === id && it.varId === sel.varId).flatMap(it => it.sets.filter(st => modeKey(st) === sel.k.split('|')[2]).map(st => ({ ...st, t: s.start }))));
    const bestE = all.filter(s => e1(s.w, s.r) != null).sort((a, b) => e1(b.w, b.r) - e1(a.w, a.r))[0];
    const heavy = all.filter(s => s.w > 0).sort((a, b) => b.w - a.w || b.r - a.r)[0];
    h += `<dl class="kv card" style="margin-top:10px"><dt>Bester Satz (e1RM)</dt><dd>${bestE ? esc(fmtSet(bestE)) + ' · ' + fmtN(e1(bestE.w, bestE.r), 1) + ' kg' : '–'}</dd><dt>Höchstes Gewicht</dt><dd>${heavy ? esc(fmtSet(heavy)) + ' · ' + fmtDate(heavy.t, false) : '–'}</dd>${sel.h && heavy ? `<dt>Beim Zurückführen</dt><dd>${fmtN(ecc(heavy.w, heavy.p))} kg</dd>` : ''}</dl>`;
  }
  h += `</div>`;
  const hist = D.sessions.filter(s => s.items.some(it => it.exId === id)).reverse();
  h += `<div class="sec"><h2>Bisherige Einheiten</h2>${hist.length ? `<div class="list">${hist.map(s => {
    const its = s.items.filter(it => it.exId === id);
    return `<button class="li" data-a="sessOpen" data-id="${s.id}"><div class="tx"><div class="t1">${fmtDay(s.start)} · ${esc(s.name)}</div>${its.map(it => `<div class="t2">${esc(varLabel(it.varId) || it.vn)}${it.sets.some(x => x.h) ? ' · Hypertrophie' : ''}</div><div class="sets">${it.sets.map(st => `<span class="set${st.h ? ' h' : ''}">${esc(fmtSet(st))}</span>`).join('')}</div>`).join('')}</div></button>`;
  }).join('')}</div>` : `<div class="card empty">Noch keine Einheit mit dieser Übung.</div>`}</div>`;
  h += `<div class="stack sec"><label class="btn blk">${ico('cam')} Eigenes Foto für diese Übung<input type="file" accept="image/*" hidden data-c="photo" data-key="ex:${id}"></label>${U.photos['ex:' + id] ? `<button class="btn blk ghost dng" data-a="photoDel" data-key="ex:${id}">Eigenes Foto entfernen</button>` : ''}</div>`;
  return { title: x.n, right: `<button class="btn ghost" data-a="exEdit" data-id="${id}">Bearbeiten</button>`, html: h };
};
function devRow(d) {
  const x = getEx(d.ex);
  return `<button class="li" data-a="devEdit" data-id="${d.id}"><div class="tx"><div class="t1">${d.brand === 'Gym80' ? `Gym80 ${d.number ? `<span class="badge num">${esc(d.number)}</span> ` : ''}${esc(d.name)}${d.number ? '' : ' <span class="badge">Nr. fehlt</span>'}` : esc([d.brand, d.name].filter(Boolean).join(' ')) + (d.number ? ` <span class="badge num">${esc(d.number)}</span>` : '')}</div><div class="t2">${esc(x ? x.n : 'keiner Übung zugeordnet')}${d.note ? ' · ' + esc(d.note) : ''}${d.hyp ? ' · Hypertrophie-Modus' : ''}</div></div>${ico('chev', 'ico chev')}</button>`;
}
VIEWS.devices = () => {
  const ds = allDev().sort((a, b) => (a.brand || '').localeCompare(b.brand || '') || (getEx(a.ex)?.n || '').localeCompare(getEx(b.ex)?.n || ''));
  return { title: 'Geräte', right: `<button class="btn ghost" data-a="devNew">${ico('plus')}</button>`, html: `<p class="note" style="margin-top:0">Mit Nummer und Standort findest du ein Gerät im Gym schneller. Hier legst du auch fest, welche Geräte den Hypertrophie-Modus haben.</p><div class="list">${ds.map(devRow).join('')}</div>` };
};
VIEWS.devEdit = ({ id, ex }) => {
  const d = id ? getDev(id) : { brand: '', name: '', number: '', note: '', ex: ex || '', hyp: false };
  const exs = allEx().sort((a, b) => a.n.localeCompare(b.n, 'de'));
  return { title: id ? 'Gerät bearbeiten' : 'Neues Gerät', html: `<form id="devForm" class="stack" data-id="${id || ''}">
    <label class="field"><span>Marke / Hersteller</span><input class="inp" name="brand" value="${esc(d.brand)}" placeholder="z. B. Technogym, Gym80" autocomplete="off"></label>
    <label class="field"><span>Gerätename</span><input class="inp" name="name" value="${esc(d.name)}" placeholder="z. B. Chest Press" autocomplete="off"></label>
    <label class="field"><span>Nummer</span><input class="inp" name="number" value="${esc(d.number)}" placeholder="z. B. D1" autocomplete="off"></label>
    <label class="field"><span>Standort-Notiz</span><input class="inp" name="note" value="${esc(d.note)}" placeholder="z. B. 1. OG, hinten links" autocomplete="off"></label>
    <label class="field"><span>Einstellung am Gerät</span><input class="inp" name="setup" value="${esc(id ? D.setup['dev:' + id] || '' : '')}" placeholder="z. B. Sitz 4, Lehne 2, Griff unten" autocomplete="off"></label>
    <label class="field"><span>Übung (Bewegung)</span><select class="inp" name="ex"><option value="">– keine –</option>${exs.map(x => `<option value="${x.id}" ${x.id === d.ex ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label>
    <label class="tog"><input type="checkbox" name="hyp" ${d.hyp ? 'checked' : ''}> Hypertrophie-Modus verfügbar</label>
    <label class="tog"><input type="checkbox" name="plates" ${d.plates ? 'checked' : ''}> Mit Scheiben beladen (Scheibenrechner)</label>
    <label class="field"><span>Grundgewicht ohne Scheiben (kg)</span><input class="inp" name="base" inputmode="decimal" value="${d.base != null ? esc(d.base) : ''}" placeholder="z. B. 0 oder 20"></label>
    <p class="note">Geräte derselben Übung kannst du im Training gegeneinander tauschen.</p>
    <button class="btn pri lg blk" type="submit">Speichern</button>
    ${id && !BDEV[id] ? `<button class="btn blk ghost dng" type="button" data-a="devDel" data-id="${id}">Gerät löschen</button>` : ''}
    ${id ? `<label class="btn blk">${ico('cam')} Eigenes Foto dieses Geräts<input type="file" accept="image/*" hidden data-c="photo" data-key="dev:${id}"></label>${U.photos['dev:' + id] ? `<button class="btn blk ghost dng" type="button" data-a="photoDel" data-key="dev:${id}">Eigenes Foto entfernen</button>` : ''}` : ''}
  </form>` };
};
VIEWS.exEdit = ({ id }) => {
  const x = id ? getEx(id) : { n: '', en: '', g: 'brust', m: '', eq: 'ma', c: '', photoFrom: '' };
  const exs = EX.slice().sort((a, b) => a.n.localeCompare(b.n, 'de'));
  return { title: id ? 'Übung bearbeiten' : 'Eigene Übung', html: `<form id="exForm" class="stack" data-id="${id || ''}">
    <label class="field"><span>Name (Deutsch)</span><input class="inp" name="n" value="${esc(x.n)}" required autocomplete="off"></label>
    <label class="field"><span>Englische Suchbegriffe</span><input class="inp" name="en" value="${esc(x.en)}" autocomplete="off"></label>
    <label class="field"><span>Primäre Muskelgruppe</span><select class="inp" name="g">${Object.entries(GROUPS).map(([k, l]) => `<option value="${k}" ${k === x.g ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="field"><span>Hauptsächlich trainierte Muskeln</span><input class="inp" name="m" value="${esc(x.m)}" autocomplete="off"></label>
    <label class="field"><span>Gerät</span><select class="inp" name="eq">${Object.entries(EQUIP).map(([k, l]) => `<option value="${k}" ${k === x.eq ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="field"><span>Ausführungshinweis</span><textarea class="inp" name="c">${esc(x.c)}</textarea></label>
    ${!id || D.cex.some(c => c.id === id) ? `<label class="field"><span>Beispielfoto übernehmen von</span><select class="inp" name="photoFrom"><option value="">– keines –</option>${exs.map(e => `<option value="${e.id}" ${e.id === x.photoFrom ? 'selected' : ''}>${esc(e.n)}</option>`).join('')}</select></label>` : ''}
    <button class="btn pri lg blk" type="submit">Speichern</button>
    ${id && BEX[id] && D.exo[id] ? `<button class="btn blk ghost" type="button" data-a="exReset" data-id="${id}">Auf Bibliotheksstand zurücksetzen</button>` : ''}
    ${id && !BEX[id] ? `<button class="btn blk ghost dng" type="button" data-a="exDel" data-id="${id}">Übung löschen</button>` : ''}
    <p class="note">Vergangene Trainings bleiben dieser Übung zugeordnet, auch wenn du sie umbenennst.</p>
  </form>` };
};

/* ---------- Verlauf ---------- */
VIEWS.verlauf = () => {
  const seg = U.hist === 'w' ? 'w' : 't';
  let h = `<div class="segc" role="tablist"><button role="tab" data-a="histSeg" data-v="t" aria-selected="${seg === 't'}">Trainings</button><button role="tab" data-a="histSeg" data-v="w" aria-selected="${seg === 'w'}">Körpergewicht</button></div>`;
  if (seg === 'w') {
    const ws = D.weights.slice().reverse();
    h += `<button class="btn blk lg" style="margin-top:14px" data-a="weigh">${ico('plus')} Gewicht eintragen</button>`;
    h += ws.length ? `<div class="list sec">${ws.map((w, i) => { const prev = ws[i + 1], d = prev ? r2(w.kg - prev.kg) : null, ss = w.sid && D.sessions.find(x => x.id === w.sid);
      return `<button class="li" data-a="weighEdit" data-id="${w.id}"><div class="tx"><div class="t1">${fmtN(w.kg, 1)} kg ${d != null && d !== 0 ? `<span class="xs mut">${d > 0 ? '+' : ''}${fmtN(d, 1)}</span>` : ''}</div><div class="t2 one">${fmtDay(w.t)} · ${fmtTime(w.t)}${ss ? ' · nach «' + esc(ss.name) + '»' : ''}</div></div>${ico('chev', 'ico chev')}</button>`; }).join('')}</div>`
      : `<div class="card empty sec">Noch keine Einträge. Nach dem Training erscheint auf der Seite «Training» eine Karte zum Eintragen.</div>`;
    return { title: 'Verlauf', html: h };
  }
  if (!D.sessions.length) return { title: 'Verlauf', html: h + `<div class="card empty sec">Noch keine abgeschlossenen Trainings.</div>` };
  let mon = '';
  for (const s of D.sessions.slice().reverse()) {
    const m = new Date(s.start).toLocaleDateString('de-CH', { month: 'long', year: 'numeric' });
    if (m !== mon) { h += (mon ? '</div>' : '') + `<h3 class="sec" style="margin:22px 2px 8px">${m}</h3><div class="list">`; mon = m; }
    const n = s.items.reduce((a, i) => a + i.sets.length, 0), w = wOf(s.id);
    h += `<button class="li" data-a="sessOpen" data-id="${s.id}"><div class="tx"><div class="t1">${esc(s.name)}</div><div class="t2">${fmtDay(s.start)} · ${fmtTime(s.start)}–${fmtTime(s.end)}</div><div class="t2"><span class="nowrap">${fmtDur(s.dur)}</span> · <span class="nowrap">${n} ${n === 1 ? 'Satz' : 'Sätze'}</span>${w ? ` · <span class="nowrap">${fmtN(w.kg, 1)} kg</span>` : ''}</div></div>${ico('chev', 'ico chev')}</button>`;
  }
  return { title: 'Verlauf', html: h + '</div>' };
};
function sessionBody(s) {
  const n = s.items.reduce((a, i) => a + i.sets.length, 0);
  let h = `<div class="kpis"><div class="kpi"><div class="v">${fmtDur(s.dur)}</div><div class="l">Dauer</div></div><div class="kpi"><div class="v">${n}</div><div class="l">bestätigte Sätze</div></div>${(() => { const np = s.items.reduce((a, i) => a + i.sets.filter(x => x.pr).length, 0); return np ? `<div class="kpi wide prk"><div class="v">${np}</div><div class="l">${np === 1 ? 'neue Bestleistung' : 'neue Bestleistungen'} in diesem Training</div></div>` : ''; })()}</div>
    <dl class="kv card" style="margin-top:10px"><dt>Datum</dt><dd>${fmtDay(s.start)}</dd><dt>Start</dt><dd>${fmtTime(s.start)}</dd><dt>Ende</dt><dd>${fmtTime(s.end)}</dd><dt>Dauer</dt><dd>${fmtClock(s.dur)}</dd>${s.planName ? `<dt>Plan</dt><dd>${esc(s.planName)}</dd>` : ''}</dl>`;
  h += `<div class="sec list">${s.items.map(it => `<button class="li" data-a="exOpen" data-id="${it.exId}"><div class="tx"><div class="t1">${esc(exName(it.exId, it.n))}</div><div class="t2">${esc(it.vn)}${it.ph ? ' · kg pro Hantel' : ''}</div><div class="sets">${it.sets.map(st => `<span class="set${st.h ? ' h' : ''}${st.pr ? ' prs' : ''}">${esc(fmtSet(st, true))}${st.pr ? ' <i class="prb">PR</i>' : ''}</span>`).join('')}</div></div></button>`).join('') || '<div class="empty">Keine bestätigten Sätze.</div>'}</div>`;
  return h;
}
VIEWS.session = ({ id }) => {
  const s = D.sessions.find(x => x.id === id);
  if (!s) return { title: 'Training', html: '<div class="empty">Nicht gefunden.</div>' };
  const w = wOf(s.id);
  const wh = `<div class="sec">${w ? `<button class="li card" style="width:100%" data-a="weighEdit" data-id="${w.id}"><div class="tx"><div class="t2">Körpergewicht nach dem Training</div><div class="t1">${fmtN(w.kg, 1)} kg · ${fmtTime(w.t)} Uhr</div></div>${ico('edit', 'ico chev')}</button>` : `<button class="btn blk" data-a="weigh" data-sid="${s.id}">Körpergewicht zu diesem Training eintragen</button>`}</div>`;
  return { title: s.name, html: sessionBody(s) + wh + `<div class="sec"><button class="btn blk ghost dng" data-a="sessDel" data-id="${s.id}">Training löschen</button></div>` };
};
VIEWS.summary = ({ id }) => {
  const s = D.sessions.find(x => x.id === id);
  if (!s) return { title: 'Zusammenfassung', html: '' };
  const sm = U.summary && U.summary.id === id ? U.summary : null;
  return { title: 'Training gespeichert', html: `<h1 style="margin:4px 0 14px">Gut gemacht.</h1>` + sessionBody(s) +
    `<p class="note sec" style="margin-bottom:0">Nach dem Wiegen in der Umkleide findest du die Gewichtseingabe oben auf der Seite «Training».</p><div class="stack sec">${sm && sm.changed && sm.planId ? `<button class="btn blk lg" data-a="flowToPlan">Geänderten Ablauf in «${esc(sm.dayName)}» speichern</button>` : ''}<button class="btn pri blk lg" data-a="doneSummary">Fertig</button></div>` };
};

/* ---------- Dashboard ---------- */
const PERIODS = [['1w', '1 Woche'], ['1m', '1 Monat'], ['3m', '3 Monate'], ['6m', '6 Monate'], ['1y', '1 Jahr'], ['all', 'Gesamt'], ['custom', 'Eigener']];
VIEWS.dashboard = () => {
  const st = U.dash, r = rangeOf(st.p, st.from, st.to);
  const ses = D.sessions.filter(s => s.start >= r.from && s.start <= r.to);
  const len = r.to - r.from + 1, prev = D.sessions.filter(s => s.start >= r.from - len && s.start < r.from);
  let h = `<div class="seg" role="group" aria-label="Zeitraum">${PERIODS.map(([k, l]) => `<button class="chip" data-a="period" data-v="${k}" aria-pressed="${st.p === k}">${l}</button>`).join('')}</div>`;
  if (st.p === 'custom') h += `<div class="dates"><label class="field"><span>Von</span><input class="inp" type="date" data-c="dFrom" value="${esc(st.from || isoDay(r.from))}"></label><label class="field"><span>Bis</span><input class="inp" type="date" data-c="dTo" value="${esc(st.to || isoDay(r.to))}"></label></div>`;
  const tot = ses.reduce((a, s) => a + s.dur, 0), weeks = Math.max(1, len / (7 * DAY));
  const allSets = ses.flatMap(s => s.items.flatMap(i => i.sets));
  const vol = allSets.reduce((a, x) => a + (x.w > 0 ? x.w * x.r : 0), 0);
  const delta = ses.length - prev.length;
  const pLabel = (PERIODS.find(p => p[0] === st.p) || [, ''])[1];
  // Wochenziel
  const wk = weekStats();
  h += `<section class="wgoal"><div class="wg-top"><div><span class="hero-k">Wochenziel</span><div class="wg-v">${wk.now}<span> / ${wk.goal} diese Woche</span></div></div>
</div>
    <div class="wg-dots" aria-hidden="true">${Array.from({ length: Math.max(wk.goal, wk.now) }, (_, i) => `<i class="${i < wk.now ? 'on' : ''}"></i>`).join('')}</div>
    <div class="wg-foot"><span><b>${wk.streak}</b> ${wk.streak === 1 ? 'Woche' : 'Wochen'} in Folge erreicht</span><span class="wg-weeks" aria-label="Letzte 8 Wochen">${wk.last.map(x => `<i class="${x.n >= wk.goal ? 'ok' : x.n ? 'part' : ''}" title="Woche ab ${fmtDate(x.ws, false)}: ${x.n}"></i>`).join('')}</span></div></section>`;
  // Kopfbereich
  h += `<section class="hero"><div class="hero-l"><span class="hero-k">${({ '1w': 'Letzte 7 Tage', '1m': 'Letzter Monat', '3m': 'Letzte 3 Monate', '6m': 'Letzte 6 Monate', '1y': 'Letztes Jahr', all: 'Gesamt', custom: 'Gewählter Zeitraum' })[st.p]}</span>
    <div class="hero-v">${ses.length}<span> ${ses.length === 1 ? 'Einheit' : 'Einheiten'}</span></div>
    <span class="hero-s nowrap">${fmtDate(r.from, new Date(r.from).getFullYear() !== new Date(r.to).getFullYear())} – ${fmtDate(r.to)}</span></div>
    ${st.p !== 'all' ? `<div class="hero-d ${delta > 0 ? 'up' : delta < 0 ? 'dn' : ''}"><b>${delta > 0 ? '+' : ''}${delta}</b><span>vs. vorheriger<br>Zeitraum</span></div>` : ''}</section>`;
  h += `<div class="kpis">
    <div class="kpi"><div class="l">Trainingszeit</div><div class="v">${fmtHM(tot)}</div></div>
    <div class="kpi"><div class="l">Ø Dauer</div><div class="v">${ses.length ? fmtDur(tot / ses.length) : '–'}</div></div>
    <div class="kpi"><div class="l">Pro Woche</div><div class="v">${fmtN(ses.length / weeks, 1)}<small> Einh.</small></div></div>
    <div class="kpi"><div class="l">Bestätigte Sätze</div><div class="v">${allSets.length}</div></div>
    <div class="kpi wide"><div class="l">Volumen (kg × Wdh, Basisgewicht)</div><div class="v">${vol >= 1000 ? fmtN(vol / 1000, 1) + '<small> t</small>' : fmtN(vol, 0) + '<small> kg</small>'}</div></div></div>`;
  {
    const wts = D.weights.filter(w => w.t >= r.from && w.t <= r.to), lw = D.weights[D.weights.length - 1];
    let wb = '';
    if (!lw) wb = `<p class="sm mut" style="margin:4px 0 0">Noch keine Einträge. Nach dem Training erscheint auf der Seite «Training» eine Karte zum Eintragen.</p>`;
    else {
      const ch = wts.length >= 2 ? r2(wts[wts.length - 1].kg - wts[0].kg) : null;
      wb = `<div class="wt-v">${fmtN(lw.kg, 1)}<small> kg</small><span class="xs mut">${fmtDay(lw.t)}</span></div>${ch != null ? `<div class="sm" style="margin-top:2px"><b>${ch > 0 ? '+' : ''}${fmtN(ch, 1)} kg</b> <span class="mut">seit ${fmtDate(wts[0].t, false)} (${wts.length} Messungen)</span></div>` : ''}`;
      if (wts.length >= 2) { U.charts.wt = { pts: wts.map(w => ({ t: w.t, v: w.kg })), label: 'Körpergewicht: ' + wts.map(w => fmtDate(w.t, false) + ' ' + fmtN(w.kg, 1) + ' kg').join(', ') }; wb += `<div class="fig" data-ch="wt" style="height:150px;margin-top:8px"></div>`; }
    }
    h += `<section class="sec card"><div class="sh"><h3>Körpergewicht</h3>${lw ? `<button class="btn ghost" style="min-height:36px" data-a="weights">Alle Einträge</button>` : ''}</div>${wb}</section>`;
  }
  // Ø Kraftzuwachs (Mittelwert der einzelnen, jeweils vergleichbaren Übungen)
  h += avgGainCard(ses, r);
  if (!ses.length) return { title: 'Dashboard', html: h + `<div class="card empty sec">Im gewählten Zeitraum gibt es noch keine Trainings.<br>Starte ein Training unter «Training».</div>` };
  // Trainingskalender (Heatmap)
  const nW = len > 100 * DAY ? 26 : 12, today0 = dayStart(Math.min(Date.now(), r.to));
  const lastMon = today0 - ((new Date(today0).getDay() + 6) % 7) * DAY, firstMon = lastMon - (nW - 1) * 7 * DAY;
  const byDay = {};
  for (const s of D.sessions) { const k = dayStart(s.start); (byDay[k] = byDay[k] || []).push(s); }
  let cells = '';
  for (let w = 0; w < nW; w++) for (let d = 0; d < 7; d++) {
    const t = firstMon + (w * 7 + d) * DAY, list = byDay[t] || [], min = list.reduce((a, s) => a + s.dur, 0) / 60000;
    const lv = !list.length ? 0 : min < 40 ? 1 : min < 70 ? 2 : 3, fut = t > today0;
    cells += `<button class="hc l${lv}${fut ? ' fut' : ''}" style="grid-column:${w + 1};grid-row:${d + 1}" ${fut ? 'disabled' : ''} data-a="heatTap" data-t="${t}" aria-label="${fmtDay(t)}: ${list.length ? list.map(s => esc(s.name)).join(', ') + ', ' + Math.round(min) + ' min' : 'kein Training'}"></button>`;
  }
  h += `<section class="sec card"><div class="sh"><h3>Trainingskalender</h3><span class="xs mut nowrap">${nW} Wochen</span></div>
    <div class="heat-wrap"><div class="heat-d" aria-hidden="true"><span>Mo</span><span></span><span>Mi</span><span></span><span>Fr</span><span></span><span>So</span></div><div class="heat" style="grid-template-columns:repeat(${nW},minmax(0,1fr))">${cells}</div></div>
    <div class="heat-f"><span class="xs mut" id="ro-heat">Tippe auf einen Tag für Details.</span><span class="heat-leg" aria-hidden="true"><span class="xs mut">kurz</span><i class="hc l1"></i><i class="hc l2"></i><i class="hc l3"></i><span class="xs mut">lang</span></span></div></section>`;
  // Trainingszeit pro Woche/Tag/Monat
  const span = len / DAY, unit = span <= 14 ? 'd' : span <= 200 ? 'w' : 'm';
  const bk = []; let c = new Date(r.from);
  if (unit === 'w') c.setDate(c.getDate() - (c.getDay() + 6) % 7);
  if (unit === 'm') c.setDate(1);
  while (c.getTime() <= r.to && bk.length < 400) {
    const s0 = c.getTime(), n = new Date(c);
    if (unit === 'd') n.setDate(n.getDate() + 1); else if (unit === 'w') n.setDate(n.getDate() + 7); else n.setMonth(n.getMonth() + 1);
    const inB = ses.filter(s => s.start >= s0 && s.start < n.getTime());
    bk.push({ t: s0, l: unit === 'm' ? new Date(s0).toLocaleDateString('de-CH', { month: 'short' }) : fmtDate(s0, false), v: Math.round(inB.reduce((a, s) => a + s.dur, 0) / 60000), n: inB.length,
      d: (unit === 'w' ? 'Woche ab ' + fmtDate(s0) : unit === 'd' ? fmtDay(s0) : new Date(s0).toLocaleDateString('de-CH', { month: 'long', year: 'numeric' })) });
    c = n;
  }
  U.charts.bars = { bk, sel: null, label: 'Trainingszeit in Minuten pro ' + (unit === 'd' ? 'Tag' : unit === 'w' ? 'Woche' : 'Monat') + ': ' + bk.filter(x => x.v).map(x => x.l + ' ' + x.v + ' min').join(', ') };
  const uL = unit === 'd' ? 'Tag' : unit === 'w' ? 'Woche' : 'Monat';
  h += `<section class="sec card"><div class="sh"><h3>Trainingszeit pro ${uL}</h3><span class="xs mut">Minuten</span></div><div class="fig" data-ch="bars"></div><p class="xs mut readout" id="ro-bars">Tippe auf einen Balken für Details.</p></section>`;
  // Muskelgruppen
  const mg = {};
  for (const s of ses) for (const it of s.items) { const g = (getEx(it.exId) || {}).g || it.g || 'andere'; mg[g] = (mg[g] || 0) + it.sets.length; }
  const mx = Math.max(...Object.values(mg), 1), sum = Object.values(mg).reduce((a, b) => a + b, 0) || 1;
  h += `<section class="sec card"><div class="sh"><h3>Sätze nach Muskelgruppe</h3><span class="xs mut">${plS(sum)}</span></div><div class="bars">${Object.entries(mg).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<div class="br"><span>${esc(GROUPS[g] || g)}</span><span class="tr"><span class="fi" style="width:${n / mx * 100}%"></span></span><span class="n">${n}<small> · ${Math.round(n / sum * 100)} %</small></span></div>`).join('')}</div><p class="xs mut" style="margin:8px 0 0">Nach primärer Muskelgruppe der Übung.</p></section>`;
  // Kraftentwicklung
  const pr = progressOf(ses).sort((a, b) => (b.ses.length >= 2) - (a.ses.length >= 2) || (b.ses.at(-1)?.t || 0) - (a.ses.at(-1)?.t || 0));
  h += `<section class="sec"><div class="sh"><h2>Kraftentwicklung</h2></div><p class="note" style="margin:-4px 0 10px">Vergleicht die geschätzte Maximalkraft (e1RM) deines besten Satzes in der ersten und der letzten Einheit. Zählen nur Einheiten am selben Gerät im selben Modus.</p>`;
  pr.forEach((p, i) => {
    const name = exName(p.exId, p.n), vl = varLabel(p.varId) || p.vn;
    const mode = p.h ? ` · <span style="color:var(--hyp);font-weight:600">H +${p.p} %</span>` : '';
    if (p.ses.length < 2) { h += `<button class="prog" data-a="exOpen" data-id="${p.exId}"><div class="pg-h"><div class="tx"><h3>${esc(name)}</h3><div class="xs mut">${esc(vl)}${mode}</div></div><span class="pill">Noch zu wenig Daten</span></div></button>`; return; }
    const a = p.ses[0], b = p.ses[p.ses.length - 1], pct = (b.e - a.e) / a.e * 100;
    U.charts['sp' + i] = { spark: p.ses.map(s => ({ t: s.t, v: s.e })) };
    h += `<button class="prog" data-a="exOpen" data-id="${p.exId}"><div class="pg-h"><div class="tx"><h3>${esc(name)}</h3><div class="xs mut">${esc(vl)}${mode}</div></div><span class="pct ${pct > 0.05 ? 'up' : pct < -0.05 ? 'dn' : ''}">${pct > 0 ? '+' : ''}${fmtN(pct, 1)} %</span></div>
      <div class="fig spark" data-ch="sp${i}" aria-hidden="true"></div>
      <div class="cmp"><div><span class="xs mut">${fmtDate(a.t, false)}</span><b>${fmtW(a.w)} × ${a.r}</b><span class="xs mut">e1RM ${fmtN(a.e, 1)} kg${p.h ? ' · zurück ' + fmtN(ecc(a.w, p.p)) + ' kg' : ''}</span></div><span class="arr">→</span><div style="text-align:right"><span class="xs mut">${fmtDate(b.t, false)}</span><b>${fmtW(b.w)} × ${b.r}</b><span class="xs mut">e1RM ${fmtN(b.e, 1)} kg${p.h ? ' · zurück ' + fmtN(ecc(b.w, p.p)) + ' kg' : ''}</span></div></div></button>`;
  });
  h += `</section>`;
  // Bestleistungen
  const allP = progressOf(D.sessions);
  const best = pr.map(p => { const top = p.ses.slice().sort((x, y) => y.e - x.e)[0]; if (!top) return null; const at = allP.find(q => q.k === p.k); const allTop = at ? Math.max(...at.ses.map(s => s.e)) : 0; return { p, top, isPR: top.e >= allTop - 1e-9 }; }).filter(Boolean);
  h += `<section class="sec"><h2>Bestleistungen im Zeitraum</h2><div style="height:10px"></div>${best.length ? `<div class="list">${best.map(({ p, top, isPR }) => `<button class="li" data-a="exOpen" data-id="${p.exId}"><div class="tx"><div class="t1">${esc(fmtW(top.w))} × ${top.r} ${isPR ? '<span class="badge pr">PR</span>' : ''}</div><div class="t2">${esc(exName(p.exId, p.n))} · ${esc(varLabel(p.varId) || p.vn)}${p.h ? ' · H +' + p.p + ' %, zurück ' + fmtN(ecc(top.w, p.p)) + ' kg' : ''} · ${fmtDate(top.t, false)}</div></div>${ico('chev', 'ico chev')}</button>`).join('')}</div>` : '<div class="card empty">Noch keine Sätze mit Gewicht.</div>'}
    <p class="note">PR heisst: dein bester Wert (höchstes e1RM) an diesem Gerät in diesem Modus, seit du Fittrack nutzt.</p></section>`;
  return { title: 'Dashboard', html: h };
};

/* ---------- Mehr / Einstellungen ---------- */
VIEWS.mehr = () => {
  const s = D.settings;
  return { title: 'Einstellungen', html: `
  <button class="lf-line" data-a="appSet" style="margin-top:4px">${ico('more')}<span class="grow">Erscheinungsbild, Daten, Mitteilungen</span><span class="lnk">App-Einstellungen</span></button>
  <section class="sset"><h2>Training</h2><div class="card stack">
    <div class="row"><div class="grow"><b>Wochenziel</b><div class="sm mut">Trainings pro Woche</div></div><div class="mini sm-mini" style="width:136px"><button data-a="goalAdj" data-n="-1" aria-label="Wochenziel senken" ${(s.weekGoal || 3) <= 1 ? 'disabled' : ''}>−</button><b>${s.weekGoal || 3}</b><button data-a="goalAdj" data-n="1" aria-label="Wochenziel erhöhen" ${(s.weekGoal || 3) >= 7 ? 'disabled' : ''}>+</button></div></div>
    <hr><label class="tog acc"><input type="checkbox" data-c="sound" ${s.sound ? 'checked' : ''}> Signalton am Ende der Pause</label>
    <p class="note" style="margin:0">Die Pausendauer stellst du pro Übung im Plan ein (Standard 2:30 bei grossen, 1:30 bei Isolationsübungen). Bei gesperrtem iPhone läuft die Pause weiter, der Ton kommt nur bei geöffneter App.</p>
    <hr><label class="field"><span>Hypertrophie-Zuschlag beim Zurückführen (%)</span><input class="inp" inputmode="decimal" data-c="hypPct" value="${s.hyp}"></label>
    <p class="note" style="margin:0">Beispiel: 50 kg Basisgewicht · ${fmtN(ecc(50, s.hyp))} kg beim Zurückführen. Die App dokumentiert die Einstellung, sie steuert das Gerät nicht. Welche Geräte den Modus haben, legst du unter Übungen → Geräte fest.</p>
    <hr><b>Gewichtsschritte für − / +</b><div class="kpis" style="margin-top:0">${Object.entries(EQUIP).map(([k, l]) => `<label class="field"><span>${l}</span><input class="inp" inputmode="decimal" data-c="step" data-k="${k}" value="${s.step[k]}"></label>`).join('')}</div>
  </div></section>
  <section class="sset"><h2>Scheibenrechner</h2><div class="card stack">
    <p class="sm mut" style="margin:0">Für Langhantel-Übungen und Geräte, die du unter Übungen → Geräte als «mit Scheiben beladen» markierst.</p>
    <label class="field"><span>Gewicht der Langhantel-Stange (kg)</span><input class="inp" inputmode="decimal" data-c="plateBarIn" value="${fmtN(s.plates.bar)}"></label>
    <fieldset class="lf-form" style="border:0;padding:0;margin:0"><legend class="lab">Vorhandene Scheiben</legend><div class="ck">${PLATES.map(p => `<label><input type="checkbox" data-c="plateHave" data-k="${p}" ${s.plates.have.includes(p) ? 'checked' : ''}><span>${fmtN(p)} kg</span></label>`).join('')}</div></fieldset>
  </div></section>
  <section class="sset"><h2>Info</h2><div class="list">
    <details class="li-d"><summary>So rechnet die App</summary><div class="sm stack">
      <p style="margin:0"><b>e1RM (geschätzte Maximalkraft)</b> nach Epley: Gewicht × (1 + Wiederholungen / 30). Nur für Sätze mit Gewicht über 0 kg und 1–12 Wiederholungen; bei 1 Wiederholung gilt das Gewicht selbst.</p>
      <p style="margin:0"><b>Kraftentwicklung</b>: bester gültiger Satz der ersten und der letzten vergleichbaren Einheit im Zeitraum. Verglichen wird nur innerhalb derselben Übung am selben Gerät, und Hypertrophie-Sätze nur mit solchen mit gleichem Zuschlag. Bei Hypertrophie zählt das Basisgewicht. Weniger als zwei Einheiten: «Noch zu wenig Daten».</p>
      <p style="margin:0"><b>Ø Kraftzuwachs</b>: Mittelwert der Veränderung der einzelnen Übungen (jede zählt gleich). «Pro Woche» und «pro Monat» rechnen die Veränderung jeder Übung auf 7 bzw. 30,4 Tage um und berücksichtigen nur Übungen mit mindestens 14 Tagen zwischen erster und letzter Einheit.</p>
      <p style="margin:0"><b>Kurzhanteln</b>: Gewicht pro Hantel. <b>Volumen</b>: Basisgewicht × Wiederholungen aller Sätze.</p></div></details>
    <details class="li-d"><summary>Bildnachweis</summary><p class="sm" style="margin:0">Übungsfotos: <a href="https://github.com/yuhonas/free-exercise-db" style="color:var(--acc)">Free Exercise DB</a>, gemeinfrei (Unlicense). Die Fotos zeigen die Bewegung allgemein, nicht die Geräte deines Gyms. Eigene Fotos kannst du pro Übung oder Gerät hinzufügen. Zahlen-Schrift: Barlow Condensed (SIL Open Font License 1.1).</p></details>
  </div></section>` };
};


/* ---------- App-Seiten: Einstellungen (bereichsübergreifend) und Mitteilungen ---------- */
function renderApp() {
  const v = U.appView || 'settings', n = unread();
  if (v === 'review') { $('#app').innerHTML = renderReview(); $('#tabs').innerHTML = ''; return; }
  const back = `<button class="iconbtn" data-a="home" aria-label="Zurück zur Startseite">${ico('back')}</button>`;
  let h;
  if (v === 'inbox') {
    const list = U.inbox || [], today = isoDay(Date.now()), yest = addDays(today, -1);
    h = `<div class="top">${back}<div class="ttl">Mitteilungen</div>${n ? `<button class="btn ghost" data-a="inboxAll">Alle gelesen</button>` : '<span style="width:44px"></span>'}</div>`;
    if (!list.length) h += `<div class="card empty sec ib-empty">${ico('bell')}<p>Noch keine Mitteilungen. Erinnerungen aus Life erscheinen hier, sobald sie eintreffen.</p></div>`;
    else {
      let cur = '';
      h += `<p class="sm mut" style="margin:4px 2px 0">${n ? `${n} ungelesen · ` : 'Alles gelesen · '}${list.length} ${list.length === 1 ? 'Mitteilung' : 'Mitteilungen'}</p>`;
      for (const x of list) {
        const d = isoDay(x.at);
        if (d !== cur) { if (cur) h += '</ul>'; h += `<h3 class="sp-day">${d === today ? 'Heute' : d === yest ? 'Gestern' : esc(dLong(d))}</h3><ul class="lf-list ib-list">`; cur = d; }
        h += `<li><button class="ib-it${x.read ? '' : ' new'}" data-a="inboxOpen" data-id="${esc(x.id)}" aria-label="${esc(x.t)}${x.read ? '' : ', ungelesen'}"><i class="ib-dot" aria-hidden="true"></i><span class="grow"><b>${esc(x.t)}</b><span>${esc(x.b)}</span></span><time>${fmtTime(x.at)}</time></button></li>`;
      }
      h += `</ul><button class="btn blk ghost dng sec" data-a="inboxClear">Liste leeren</button>`;
    }
  } else {
    const th = D.settings.theme || 'auto', le = D.lastExport ? fmtDay(D.lastExport) : 'noch nie';
    h = `<div class="top">${back}<div class="ttl">Einstellungen</div><span style="width:44px"></span></div>
  <p class="sm mut" style="margin:0 2px">Gilt für die ganze App. Was nur Gym, Sport oder Life betrifft, findest du unter «Einstellungen» im jeweiligen Bereich.</p>
  <section class="sset"><h2>Erscheinungsbild</h2><div class="card">
    <div class="segc" role="radiogroup" aria-label="Erscheinungsbild">${[['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, l]) => `<button role="radio" data-a="theme" data-v="${k}" aria-checked="${th === k}">${l}</button>`).join('')}</div>
    <p class="note" style="margin:8px 0 0">«Automatisch» folgt der Einstellung deines iPhones.</p></div></section>
  <section class="sset"><h2>Mitteilungen</h2>${pushCard()}
    <label class="lf-sw" style="margin-top:10px"><input type="checkbox" role="switch" data-c="review" ${D.settings.review !== false ? 'checked' : ''}><span class="grow"><b>Wochenrückblick</b><small>Am Planungstag der Wochenplanung (Standard Sonntag 18:00) als Mitteilung</small></span></label>
    <button class="lf-line" data-a="inbox">${ico('bell')}<span class="grow">Alle Mitteilungen</span><span class="lnk">${n ? n + ' ungelesen' : 'Ansehen'}</span></button>
    <button class="lf-line" data-a="review">${ico('dash')}<span class="grow">Wochenrückblick ansehen</span><span class="lnk">KW ${kwOf(reviewWeek())}</span></button></section>
  <section class="sset"><h2>Daten und Sicherung</h2>${backupCard()}<div class="card stack" style="margin-top:12px">
    <p style="margin:0">Alle Daten liegen nur auf diesem iPhone. Wenn du die App vom Home-Bildschirm löschst, gehen sie verloren. Sichere deshalb regelmässig, z. B. in «Dateien» oder iCloud Drive.</p>
    <p class="sm mut" style="margin:0">Letzter Datei-Export: ${le} · ${D.sessions.length} Trainings · ${D.weights.length} Gewichtseinträge · ${D.life.tasks.length} Aufgaben</p>
    <button class="btn blk" data-a="export">Als Datei exportieren</button>
    <label class="btn blk">Aus Datei wiederherstellen<input type="file" accept="application/json,.json" hidden data-c="import"></label>
    <button class="btn blk" data-a="update">Nach Updates suchen</button>
    <p class="xs mut" id="persist" style="margin:0"></p>
  </div></section>
  <section class="sset"><h2>Bereiche</h2><ul class="lf-list">${[['gym', 'Gym', 'Wochenziel, Pausen, Hypertrophie, Gewichtsschritte', '#b3401f'], ['sport', 'Sport', 'Kalender-Abo, angezeigte Wettbewerbe', '#0a7578'], ['life', 'Life', 'Wochenplanung, Apple-Kalender', '#3d4f8a']].map(([k, l, d, c]) => `<li><button class="lf-row" data-a="goSet" data-v="${k}" style="--c:${c}"><span class="lf-dot"></span><span class="grow"><b>${l}</b><span class="sm mut">${d}</span></span>${ico('chev', 'ico mut')}</button></li>`).join('')}</ul></section>
  <section class="sset"><h2>Info</h2><div class="list">
    <details class="li-d"><summary>Auf dem iPhone installieren</summary><p class="sm" style="margin:0">In Safari öffnen → Teilen-Symbol → «Zum Home-Bildschirm» → «Hinzufügen». Danach startet Fittrack im Vollbild und funktioniert ohne Internet.</p></details>
  </div><p class="xs mut" style="text-align:center;margin-top:10px">Fittrack ${VERSION}</p></section>
  <section class="sset"><button class="btn blk ghost dng" data-a="wipe">Alle Daten löschen</button></section>`;
  }
  $('#app').innerHTML = h; $('#tabs').innerHTML = '';
}

/* ---------- Laufendes Training ---------- */
const COMPOUND = new Set(['chestpress', 'bench', 'incline', 'ohp', 'ohpStand', 'pulldown', 'pulldownClose', 'pulldownOne', 'pullup', 'row', 'rowBent', 'rowOne', 'legpress', 'squat', 'goblet', 'deadlift', 'rdl', 'hipthrust', 'dip', 'pushup', 'lunge']);
const restDefault = exId => COMPOUND.has((getEx(exId) || {}).p) ? 150 : 90;
const fmtRest = sec => Math.floor(sec / 60) + ':' + pad(sec % 60);
const setupKey = it => it.varId && it.varId !== 'std' ? 'dev:' + it.varId : 'ex:' + it.exId;
function mkSet() { return { id: uid(), w: null, r: null, h: false, p: 0, done: false }; }
function mkItem(exId, varId, t) {
  const vs = varIds(exId); if (!vs.includes(varId)) varId = vs[0];
  const n = Math.max(1, Math.min(12, (t && t.sets) || 3));
  return { uid: uid(), exId, varId, t: t || null, rest: (t && t.rest) || restDefault(exId), hyp: false, sets: Array.from({ length: n }, mkSet), sel: null, draft: null };
}
async function startTraining(planId, dayId) {
  if (D.active) { if (!await ask('Es läuft bereits ein Training', 'Möchtest du das laufende Training fortsetzen?', 'Fortsetzen', false)) return; openWork(); return; }
  const p = D.plans.find(x => x.id === planId), d = p && p.days.find(x => x.id === dayId);
  D.active = { id: uid(), planId: p ? p.id : null, dayId: d ? d.id : null, planName: p ? p.name : '', name: d ? d.name : 'Freies Training', start: Date.now(), idx: 0, changed: false,
    items: d ? d.items.filter(i => getEx(i.exId)).map(i => mkItem(i.exId, i.varId, { sets: i.sets, rmin: i.rmin, rmax: i.rmax, rest: i.rest, note: i.note || '' })) : [] };
  await save();
  openWork();
  if (!d) pickExercise('Übung hinzufügen', addItem);
}
function openWork() { U.workOpen = true; drawWork(); }
function closeWork() { U.workOpen = false; $('#work').hidden = true; render(); }
const curItem = () => D.active && D.active.items[D.active.idx];
function selSet(it) {
  if (it.sel === 'new') return null;
  let s = it.sets.find(x => x.id === it.sel);
  if (!s) { s = it.sets.find(x => !x.done); it.sel = s ? s.id : 'new'; }
  return s || null;
}
function draftOf(it) {
  if (!it.draft) { const l = it.sets.filter(s => s.done).at(-1); it.draft = { w: l ? l.w : null, r: l ? l.r : null, h: l ? l.h : it.hyp }; }
  return it.draft;
}
// ---------- Körpergewicht (wird nach dem Wiegen separat erfasst und mit dem Training verknüpft)
const dtLocal = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const wOf = sid => D.weights.find(w => w.sid === sid);
function weighPending() {
  const s = D.sessions[D.sessions.length - 1];
  if (!s || s.noWeigh || wOf(s.id) || Date.now() - s.end > 12 * 3600e3) return null;
  return s;
}
function weighSheet(id, sid) {
  const w = id ? D.weights.find(x => x.id === id) : null;
  const recent = D.sessions.slice(-12).reverse(), pend = weighPending();
  const defSid = w ? (w.sid || '') : (sid || (pend ? pend.id : ''));
  const lastKg = D.weights.length ? D.weights[D.weights.length - 1].kg : null;
  openSheet(() => `<div class="sh"><h2>${w ? 'Gewicht bearbeiten' : 'Körpergewicht eintragen'}</h2><button class="btn ghost" data-a="sheetClose">Schliessen</button></div>
    <form id="wForm" data-id="${w ? w.id : ''}" class="stack">
      <label class="field"><span>Gewicht in kg</span><input class="inp big" name="kg" inputmode="decimal" value="${w ? w.kg : ''}" placeholder="${lastKg ? 'zuletzt ' + fmtN(lastKg) : 'z. B. 78.4'}" autocomplete="off" enterkeyhint="done"></label>
      <label class="field"><span>Zeitpunkt</span><input class="inp" type="datetime-local" name="t" value="${dtLocal(w ? w.t : Date.now())}"></label>
      <label class="field"><span>Gehört zum Training</span><select class="inp" name="sid"><option value="">– kein Training –</option>${recent.map(x => `<option value="${x.id}" ${x.id === defSid ? 'selected' : ''}>${esc(x.name)} · ${fmtDate(x.start, false)} ${fmtTime(x.end)}</option>`).join('')}</select></label>
      <button class="btn pri lg blk" type="submit">Speichern</button>
      ${w ? `<button type="button" class="btn blk ghost dng" data-a="wDel" data-id="${w.id}">Eintrag löschen</button>` : ''}
    </form>`);
  setTimeout(() => { const i = $('#wForm [name=kg]'); if (i) i.focus(); }, 60);
}
const weekStart = t => { const d = dayStart(t); return d - ((new Date(d).getDay() + 6) % 7) * DAY; };
function weekStats() {
  const goal = D.settings.weekGoal || 3, cnt = {};
  for (const s of D.sessions) { const w = weekStart(s.start); cnt[w] = (cnt[w] || 0) + 1; }
  const cur = weekStart(Date.now()), now = cnt[cur] || 0;
  let streak = 0, w = cur - 7 * DAY;
  while ((cnt[w] || 0) >= goal) { streak++; w -= 7 * DAY; }
  if (now >= goal) streak++;
  const last = Array.from({ length: 8 }, (_, i) => { const ws = cur - (7 - i) * 7 * DAY; return { ws, n: cnt[ws] || 0 }; });
  return { goal, now, streak, last };
}
// Richtlinie: Ziel aus dem Plan + Steigerungs-Empfehlung aus dem letzten Training (gleiche Übung, gleiches Gerät)
function guideOf(it, e, rec) {
  const t = it.t || {}, rmin = t.rmin, rmax = t.rmax;
  const goal = rmin || rmax ? `${t.sets || it.sets.length} × ${rmin || ''}${rmax && rmax !== rmin ? '–' + rmax : ''} Wdh` : plS(it.sets.length);
  let tip = '', up = null;
  if (rec && rmax) {
    const ws = rec.sets.filter(x => x.w > 0);
    if (ws.length) {
      const top = Math.max(...ws.map(x => x.w)), atTop = ws.filter(x => x.w === top);
      const st = +D.settings.step[e.eq] || 2.5, inc = Math.max(st, Math.round(top * 0.025 / st) * st);
      if (atTop.every(x => x.r >= rmax)) { up = r2(top + inc); tip = `Ziel erreicht (${rmax} Wdh) → heute ${fmtN(up)} kg`; }
      else if (rmin && atTop.some(x => x.r < rmin)) tip = `Unter ${rmin} Wdh → ${fmtN(top)} kg halten oder leicht senken`;
      else tip = `${fmtN(top)} kg halten, 1 Wdh mehr pro Satz anstreben`;
    }
  }
  return { goal, tip, up };
}
function restHTML() {
  const a = D.active; if (!a || !a.restEnd) return '';
  const left = Math.ceil((a.restEnd - Date.now()) / 1000);
  if (left < -60) { a.restEnd = null; return ''; }
  return `<div class="rest${left <= 0 ? ' done' : ''}" id="restBox" data-a="noop" role="timer" aria-live="polite"><div class="rest-t"><span id="restL">${left <= 0 ? 'Pause vorbei. Nächster Satz.' : 'Pause'}</span><b id="restT">${left <= 0 ? '0:00' : fmtRest(left)}</b></div><button data-a="restAdj" data-n="-15" aria-label="15 Sekunden weniger">−15</button><button data-a="restAdj" data-n="15" aria-label="15 Sekunden mehr">+15</button><button data-a="restSkip" aria-label="Pause beenden">${ico('x')}</button></div>`;
}
function beep() {
  if (!D.settings.sound) return;
  try {
    const ac = U.ac; if (!ac) return;
    [0, 0.25, 0.5].forEach((t, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i === 2 ? 1320 : 880; o.connect(g); g.connect(ac.destination);
      const t0 = ac.currentTime + t; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18); o.start(t0); o.stop(t0 + 0.2); });
  } catch (e) { }
}
function restTick() {
  const a = D && D.active; if (!a || !a.restEnd) return;
  const left = Math.ceil((a.restEnd - Date.now()) / 1000), box = $('#restBox');
  if (left <= 0 && !a.restAlerted) { a.restAlerted = true; beep(); if (navigator.vibrate) try { navigator.vibrate([200, 100, 200]); } catch (e) { } saveSoon(); }
  if (left < -60) { a.restEnd = null; if (box) box.remove(); saveSoon(); return; }
  if (!box) { if (U.workOpen) { const wm = $('.wmedia'); if (wm) wm.insertAdjacentHTML('beforeend', restHTML()); } return; }
  box.classList.toggle('done', left <= 0);
  $('#restT').textContent = left <= 0 ? '0:00' : fmtRest(left);
  $('#restL').textContent = left <= 0 ? 'Pause vorbei. Nächster Satz.' : 'Pause';
}
function drawWork() {
  const host = $('#work'), a = D.active;
  if (!U.workOpen || !a) { host.hidden = true; return; }
  host.hidden = false;
  const it = curItem();
  const timer = `<div class="timer"><b data-tm>${fmtClock(Date.now() - a.start)}</b><span>Trainingszeit · seit ${fmtTime(a.start)}</span></div>`;
  const topbar = `<div class="wtop"><button class="iconbtn" data-a="workMin" aria-label="Training minimieren">${ico('min')}</button>${timer}<button class="iconbtn" data-a="workList" aria-label="Ablauf und Beenden">${ico('list')}</button></div>`;
  if (!it) {
    host.innerHTML = `<div class="wmedia">${topbar}<div class="ph" style="color:#ccc">Noch keine Übung in dieser Einheit.</div></div><div class="wpanel"><div class="stack"><button class="btn pri lg blk" data-a="workAdd">${ico('plus')} Übung hinzufügen</button><button class="btn lg blk" data-a="finish">Training beenden</button></div></div>`;
    return;
  }
  const e = getEx(it.exId) || { n: 'Unbekannt', eq: 'ma' };
  const m = media(it.exId, it.varId);
  const imgs = !m ? `<div class="ph">Kein Foto hinterlegt. Unter «Details» kannst du ein eigenes hinzufügen.</div>` : m.own ? `<img src="${m.own}" alt="${esc(e.n)}">` : `<img src="${m.a}" alt="${esc(e.n)} – Start"><img class="b" src="${m.b}" alt="${esc(e.n)} – Ende">`;
  const vids = varIds(it.exId);
  const s = selSet(it), cur = s || draftOf(it), isNew = !s, editingDone = s && s.done;
  const hypOK = hypAvail(it.varId);
  const ph = perHand(e);
  const doneN = it.sets.filter(x => x.done).length, allDone = isNew && doneN === it.sets.length && doneN > 0;
  const tgt = it.t && (it.t.rmin || it.t.rmax) ? `Ziel ${it.t.sets || it.sets.length} × ${it.t.rmin || ''}${it.t.rmax && it.t.rmax !== it.t.rmin ? '–' + it.t.rmax : ''} Wdh` : '';
  // Letztes Training
  const rec = lastRec(it.exId, it.varId, a.start);
  const gd = guideOf(it, e, rec);
  let last = '';
  if (rec) {
    const sm = lastSummary(rec);
    last = `<div class="last col"><div class="r1"><div class="l1"><b>Letztes Training</b> · ${fmtDate(rec.s.start, false)} · ${plS(rec.sets.length)}</div><button class="btn adopt" data-a="adopt">Übernehmen</button></div>${sm.mode !== 'Normal' ? `<div class="hm">${esc(sm.mode)}</div>` : ''}<div class="l2">${esc(sm.line)}</div>${sm.eccLine ? `<div class="l3">${esc(sm.eccLine)}</div>` : ''}${gd.tip ? (gd.up ? `<button class="tipb" data-a="adopt" data-up="${gd.up}"><span>↗ ${esc(gd.tip)}</span><u>Übernehmen</u></button>` : `<div class="tip">→ ${esc(gd.tip)}</div>`) : ''}</div>`;
    { const o = lastOther(it.exId, it.varId); if (o && o.s.start < rec.s.start) { const so = lastSummary(o); last = last.replace(/<\/div>$/, `<div class="l4">Früher auf ${esc(varLabel(o.varId) || o.vn)} (${fmtDate(o.s.start, false)}): ${esc(so.line)}</div></div>`); } }
  } else {
    const o = lastOther(it.exId, it.varId);
    if (o) { const sm = lastSummary(o); last = `<div class="last col oth"><div class="r1"><div class="l1"><b>Erstmals auf ${esc(varLabel(it.varId))}</b></div><button class="btn adopt" data-a="adopt" data-other="1">Als Start übernehmen</button></div><div class="l2">${esc(sm.line)}${sm.mode !== 'Normal' ? ' · ' + esc(sm.mode) : ''}</div><div class="l3 mut">auf ${esc(varLabel(o.varId) || o.vn)} am ${fmtDate(o.s.start, false)} · andere Maschine, Gewicht prüfen</div></div>`; }
    else last = `<div class="last other"><div class="tx mut">Erstes Training${vids.length > 1 || it.varId !== 'std' ? ' auf diesem Gerät' : ' dieser Übung'}. Die Felder sind leer.</div></div>`;
  }
  const chips = it.sets.map((x, i) => `<button class="sbtn${x.done ? ' done' : ''}${x.h ? ' h' : ''}${s && s.id === x.id ? ' sel' : ''}" data-a="selSet" data-id="${x.id}"><small>${x.done ? '✓ ' : ''}Satz ${i + 1}${x.h ? ' · H' : ''}${x.pr ? ' <i class="prb">PR</i>' : ''}</small>${x.w != null || x.r != null ? `${x.w != null ? fmtN(x.w) : '–'} × ${x.r ?? '–'}` : '<span class="mut">offen</span>'}</button>`).join('') +
    `<button class="sbtn add${isNew ? ' sel' : ''}" data-a="selNew" aria-label="Satz hinzufügen">+</button>`;
  const setNo = isNew ? it.sets.length + 1 : it.sets.indexOf(s) + 1;
  const wLabel = ph ? 'kg pro Hantel' : e.eq === 'kg' ? 'Zusatz-kg' : e.eq === 'ma' && it.exId === 'klimmzug_assist' ? 'kg Unterstützung' : 'kg';
  const hinfo = cur.h && cur.w > 0 ? `${fmtN(cur.w)} kg Basisgewicht · ${fmtN(ecc(cur.w, (s && s.done && s.h) ? s.p : D.settings.hyp))} kg beim Zurückführen` : cur.h ? `Zurückführen +${(s && s.done && s.h) ? s.p : D.settings.hyp} %` : '';
  host.innerHTML = `
  <div class="wmedia${m && !m.own ? ' anim' : ''}" data-a="details">${imgs}${topbar}${restHTML()}<div class="wcap">${m ? `<span class="badge">${esc(m.short || m.label)}</span>` : ''}</div></div>
  <div class="wpanel">
    <div class="wname"><h2>${esc(e.n)}</h2><span class="pos">${a.idx + 1} / ${a.items.length}</span><button class="iconbtn sf" style="width:40px;height:40px" data-a="details" aria-label="Details">${ico('info')}</button></div>
    ${vids.length > 1 ? `<div class="vars" role="group" aria-label="Gerät wählen">${vids.map(v => { const d = getDev(v); return `<button class="vbtn" data-a="switchVar" data-v="${v}" aria-pressed="${v === it.varId}">${d && d.brand === 'Gym80' && d.number ? `Gym80 <span class="badge num">${esc(d.number)}</span>` : esc(devLabel(d))}${v !== it.varId && v !== vids[0] ? '' : ''}</button>`; }).join('')}</div>` : (it.varId !== 'std' ? `<div class="xs mut" style="margin-top:4px">${esc(varLabel(it.varId))}</div>` : '')}
    <div class="goal"><b>Ziel</b> ${esc(gd.goal)} · Pause ${fmtRest(it.rest || restDefault(it.exId))}</div>
    ${it.t && it.t.note ? `<div class="wnote">${ico('info')}<span>${esc(it.t.note)}</span></div>` : ''}
    <button class="setup${D.setup[setupKey(it)] ? '' : ' empty'}" data-a="setupEdit">${ico('edit')}<span>${D.setup[setupKey(it)] ? esc(D.setup[setupKey(it)]) : 'Einstellung am Gerät notieren (Sitz, Lehne …)'}</span></button>
    ${last}
    <div class="wsets" aria-label="Sätze">${chips}</div>
    <div class="ed">
      <div class="stp"><button data-a="inc" data-f="w" data-d="-1" aria-label="Gewicht verringern">−</button><label><input id="inW" inputmode="decimal" enterkeyhint="next" autocomplete="off" data-c="w" value="${cur.w ?? ''}" placeholder="–" aria-label="Gewicht in ${wLabel}"><small>${wLabel}</small></label><button data-a="inc" data-f="w" data-d="1" aria-label="Gewicht erhöhen">+</button></div>
      <div class="stp"><button data-a="inc" data-f="r" data-d="-1" aria-label="Wiederholungen verringern">−</button><label><input id="inR" inputmode="numeric" enterkeyhint="done" autocomplete="off" data-c="r" value="${cur.r ?? ''}" placeholder="–" aria-label="Wiederholungen"><small>Wdh${it.t && (it.t.rmin || it.t.rmax) ? ' · Ziel ' + (it.t.rmin || '') + (it.t.rmax && it.t.rmax !== it.t.rmin ? '–' + it.t.rmax : '') : ''}</small></label><button data-a="inc" data-f="r" data-d="1" aria-label="Wiederholungen erhöhen">+</button></div>
    </div>
    ${hypOK ? `<div class="hrow"><label class="tog"><input type="checkbox" data-c="hypItem" ${it.hyp ? 'checked' : ''}> Hypertrophie</label><span class="xs mut">gilt für alle Sätze</span></div>${hinfo ? `<div class="hinfo">${esc(hinfo)}</div>` : ''}` : ''}
    ${plateBase(it) != null ? `<button class="plrow" data-a="plates"><span>Scheiben pro Seite</span><b id="plSum">${esc(plateText(plateCalc(cur.w, plateBase(it))))}</b>${ico('chev')}</button>` : ''}
    <div class="wact"><button class="iconbtn" data-a="exPrev" aria-label="Vorherige Übung" ${a.idx === 0 ? 'disabled' : ''}>${ico('prev')}</button>
      ${editingDone ? `<div class="row" style="gap:8px"><button class="btn lg grow dng" data-a="setDel">Löschen</button><button class="btn pri lg grow" data-a="setOk">Fertig</button></div>`
        : allDone && a.idx < a.items.length - 1 ? `<div class="row" style="gap:8px"><button class="btn lg grow" data-a="setConfirm" aria-label="Zusätzlichen Satz ${setNo} bestätigen">+ Satz ${setNo}</button><button class="btn pri lg grow" data-a="exNext">Weiter</button></div>`
        : allDone ? `<div class="row" style="gap:8px"><button class="btn lg grow" data-a="setConfirm" aria-label="Zusätzlichen Satz ${setNo} bestätigen">+ Satz ${setNo}</button><button class="btn pri lg grow" data-a="workList">Beenden …</button></div>`
        : `<button class="btn pri lg" data-a="setConfirm">Satz ${setNo} bestätigen</button>`}
      <button class="iconbtn" data-a="exNext" aria-label="Nächste Übung" ${a.idx >= a.items.length - 1 ? 'disabled' : ''}>${ico('next')}</button></div>
    <div class="xs mut wfoot" style="text-align:center;margin-top:6px">${doneN} von ${it.sets.length} Sätzen bestätigt${ph ? ' · Gewicht pro Hantel' : ''}${isNew ? '' : ` · <button class="btn ghost" style="min-height:28px;padding:0 4px;font-size:13px" data-a="setDel">Satz entfernen</button>`}</div>
  </div>`;
}
function workSheetList() {
  const a = D.active;
  return `<div class="sh"><h2>${esc(a.name)}</h2><button class="btn ghost" data-a="sheetClose">Schliessen</button></div>
  <p class="sm mut" style="margin:0 0 10px">Gestartet ${fmtTime(a.start)} · Änderungen gelten nur für diese Einheit.</p>
  <ol class="wl">${a.items.map((it, i) => { const d = it.sets.filter(s => s.done).length, n = it.sets.length; return `<li class="wli${i === a.idx ? ' cur' : ''}"><button class="wgo" data-a="goItem" data-i="${i}"><span class="pno${d >= n && n ? ' ok' : ''}">${d >= n && n ? '✓' : i + 1}</span><span class="tx"><span class="t1">${esc(exName(it.exId))}</span><span class="t2">${esc(varLabel(it.varId))} · ${d}/${n} Sätze</span></span></button><span class="wbtns"><button class="iconbtn" data-a="itMove" data-i="${i}" data-dir="-1" aria-label="Nach oben" ${i === 0 ? 'disabled' : ''}>${ico('up')}</button><button class="iconbtn" data-a="itMove" data-i="${i}" data-dir="1" aria-label="Nach unten" ${i === a.items.length - 1 ? 'disabled' : ''}>${ico('down')}</button><button class="iconbtn" style="color:var(--warn)" data-a="itDel" data-i="${i}" aria-label="Entfernen">${ico('x')}</button></span></li>`; }).join('')}</ol>
  <div class="stack" style="margin-top:12px"><button class="btn blk" data-a="workAdd">${ico('plus')} Übung hinzufügen</button>
  ${a.planId && a.changed ? `<button class="btn blk" data-a="flowToPlanLive">Aktuellen Ablauf in Plan «${esc(a.name)}» speichern</button>` : ''}
  <button class="btn pri blk lg" data-a="finish">Training beenden</button><button class="btn blk ghost dng" data-a="discard">Training verwerfen</button></div>`;
}
function workSheetDetails() {
  const it = curItem(), e = getEx(it.exId) || {}, d = getDev(it.varId);
  return `<div class="sh"><h2>${esc(e.n)}</h2><button class="btn ghost" data-a="sheetClose">Schliessen</button></div>
  ${photoHTML(media(it.exId, it.varId), 'photo', e.n)}
  <dl class="kv" style="margin-top:12px"><dt>Muskeln</dt><dd>${esc(e.m || '–')}</dd><dt>Gerät</dt><dd>${esc(EQUIP[e.eq] || '')}${d ? ' · ' + esc(devLabel(d)) : ''}</dd>${d && d.number ? `<dt>Nummer</dt><dd><span class="badge num">${esc(d.number)}</span></dd>` : ''}${d && d.note ? `<dt>Standort</dt><dd>${esc(d.note)}</dd>` : ''}${it.t ? `<dt>Ziel</dt><dd>${it.t.sets || '–'} Sätze · ${it.t.rmin || '–'}–${it.t.rmax || '–'} Wdh · 1–3 Wdh Reserve</dd>` : ''}<dt>Hypertrophie</dt><dd>${hypAvail(it.varId) ? 'verfügbar · +' + D.settings.hyp + ' % zurück' : 'an diesem Gerät nicht verfügbar'}</dd></dl>
  ${e.c ? `<p>${esc(e.c)}</p>` : ''}
  <div class="pit-rest" style="margin:6px 0 14px"><span class="nl">Pause bei dieser Übung</span><div class="mini"><button data-a="restItem" data-n="-1" aria-label="15 Sekunden kürzer">−</button><b>${fmtRest(it.rest || restDefault(it.exId))}</b><button data-a="restItem" data-n="1" aria-label="15 Sekunden länger">+</button></div></div>
  <div class="stack"><button class="btn blk" data-a="workReplace">${ico('swap')} Übung ersetzen (nur diese Einheit)</button>
  <label class="btn blk">${ico('cam')} Eigenes Foto ${d ? 'dieses Geräts' : 'dieser Übung'}<input type="file" accept="image/*" hidden data-c="photo" data-key="${d ? 'dev:' + d.id : 'ex:' + it.exId}"></label>
  <button class="btn blk ghost dng" data-a="itDel" data-i="${D.active.idx}">Übung aus dieser Einheit entfernen</button></div>`;
}
function addItem(exId) {
  const a = D.active; const n = mkItem(exId, varIds(exId)[0], null);
  a.items.splice(a.items.length ? a.idx + 1 : 0, 0, n); a.idx = a.items.indexOf(n); a.changed = true;
  closeSheet(); save(); drawWork();
}
function replaceCur(exId) {
  const a = D.active, it = curItem();
  const done = it.sets.filter(s => s.done);
  const n = mkItem(exId, varIds(exId)[0], it.t);
  if (done.length) { it.sets = done; it.sel = null; n.sets = Array.from({ length: Math.max(1, (it.t?.sets || 3) - done.length) }, mkSet); a.items.splice(a.idx + 1, 0, n); a.idx++; }
  else a.items[a.idx] = n;
  a.changed = true; closeSheet(); save(); drawWork();
}
function switchVar(v) {
  const a = D.active, it = curItem();
  if (v === it.varId) return;
  const done = it.sets.filter(s => s.done), open = it.sets.filter(s => !s.done).length;
  if (done.length) {
    const n = mkItem(it.exId, v, it.t); n.sets = Array.from({ length: Math.max(1, open) }, mkSet);
    it.sets = done; it.sel = null; a.items.splice(a.idx + 1, 0, n); a.idx++;
  } else {
    it.varId = v; it.draft = null; it.sel = null;
    for (const s of it.sets) { s.w = null; if (!hypAvail(v)) s.h = false; }
    if (!hypAvail(v)) it.hyp = false;
  }
  a.changed = true; save(); drawWork(); toast('Gerät: ' + varLabel(v));
}
function adoptLast(up, other) {
  const it = curItem(), rec = other ? lastOther(it.exId, it.varId) : lastRec(it.exId, it.varId, D.active.start); if (!rec) return;
  const top = up ? Math.max(...rec.sets.map(x => x.w || 0)) : null;
  const open = it.sets.filter(s => !s.done);
  const hypOK = hypAvail(it.varId);
  rec.sets.forEach((ls, i) => {
    let s = open[i];
    if (!s) { s = mkSet(); it.sets.push(s); }
    s.w = up && ls.w === top ? up : ls.w; s.r = ls.r; s.p = s.h ? D.settings.hyp : 0;
  });
  it.hyp = hypOK && rec.sets.some(s => s.h);
  for (const s of it.sets) { s.h = it.hyp; if (s.done) s.p = s.h ? (s.p || D.settings.hyp) : 0; }
  it.sel = null; selSet(it);
  save(); drawWork(); toast(other ? 'Werte vom ' + varLabel(rec.varId) + ' übernommen. Prüfe das Gewicht, die Geräte fühlen sich verschieden an.' : 'Werte übernommen. Bestätige jeden Satz einzeln.');
}
function confirmSet() {
  const it = curItem(), e = getEx(it.exId) || {};
  let s = selSet(it); const src = s || draftOf(it);
  if (!(src.r >= 1)) { toast('Wiederholungen fehlen'); $('#inR')?.focus(); return; }
  if (src.w == null && e.eq !== 'kg') { toast('Gewicht fehlt. Ohne Zusatzgewicht 0 eintragen.'); $('#inW')?.focus(); return; }
  if (!s) { s = mkSet(); Object.assign(s, { w: src.w, r: src.r, h: src.h }); it.sets.push(s); it.draft = null; }
  s.w = s.w ?? 0; s.r = Math.round(s.r); s.h = hypAvail(it.varId) && !!it.hyp; s.p = s.h ? D.settings.hyp : 0; s.done = true; s.at = Date.now();
  D.active.restEnd = Date.now() + (it.rest || restDefault(it.exId)) * 1000; D.active.restAlerted = false;
  try { if (!U.ac && D.settings.sound) U.ac = new (window.AudioContext || window.webkitAudioContext)(); if (U.ac && U.ac.state === 'suspended') U.ac.resume(); } catch (e) { }
  it.draft = { w: s.w, r: s.r, h: s.h };
  it.sel = null; selSet(it);
  const pr = prCheck(it, s); s.pr = !!pr;
  if (navigator.vibrate) try { navigator.vibrate(pr ? [60, 60, 120] : 15); } catch (x) { }
  save(); drawWork();
  const left = it.sets.filter(x => !x.done).length;
  if (pr) {
    const t = pr.eP ? `${fmtW(s.w)} × ${s.r} · e1RM ${fmtN(pr.e, 1)} kg (bisher ${fmtN(pr.bestE, 1)} kg)` : `${fmtW(s.w)} (bisher ${fmtW(pr.bestW)})`;
    toast(t, { title: pr.eP ? 'Neue Bestleistung' : 'Neues Höchstgewicht', pr: true, ms: 4500 }); return;
  }
  if (!left) { const nx = D.active.items[D.active.idx + 1]; toast(nx ? 'Übung erledigt. Weiter mit ' + exName(nx.exId) : 'Alle Sätze erledigt'); }
}
async function finishWork() {
  const a = D.active;
  const done = a.items.reduce((n, it) => n + it.sets.filter(s => s.done).length, 0);
  const open = a.items.reduce((n, it) => n + it.sets.filter(s => !s.done && (s.w != null || s.r != null)).length + (it.sel === 'new' || !it.sets.some(s => !s.done) ? (it.draft && it.draft.edited ? 1 : 0) : 0), 0);
  closeSheet();
  if (!await ask('Training beenden?', `Dauer ${fmtClock(Date.now() - a.start)} · ${plS(done, 'bestätigte')}.${open ? ` ${open === 1 ? '1 nicht bestätigter Satz wird' : open + ' nicht bestätigte Sätze werden'} nicht gespeichert.` : ''}`, 'Speichern & beenden', false, 'Weiter trainieren')) return;
  const end = Date.now();
  const s = { id: a.id, planId: a.planId, dayId: a.dayId, planName: a.planName, name: a.name, start: a.start, end, dur: end - a.start,
    items: a.items.map(it => { const e = getEx(it.exId) || {}; return { exId: it.exId, n: e.n, varId: it.varId, vn: varLabel(it.varId), eq: e.eq, g: e.g, ph: perHand(e), sets: it.sets.filter(x => x.done).map(x => ({ w: x.w ?? 0, r: x.r, h: !!x.h, p: x.h ? x.p : 0, at: x.at, ...(x.pr ? { pr: true } : {}) })) }; }).filter(i => i.sets.length) };
  U.summary = { id: s.id, changed: a.changed, planId: a.planId, dayId: a.dayId, dayName: a.name, flow: flowOf(a) };
  D.sessions.push(s); D.sessions.sort((x, y) => x.start - y.start);
  lifeGymDone(s.start);
  D.active = null;
  await save();
  U.workOpen = false; $('#work').hidden = true;
  { const t = $('#toast'); if (t) { t.hidden = true; clearTimeout(toastT); } }
  U.tab = 'training'; U.stack = [{ view: 'summary', params: { id: s.id } }]; render(); window.scrollTo(0, 0);
}
function flowOf(a) {
  const out = [];
  for (const it of a.items) {
    const prev = out[out.length - 1];
    if (prev && prev.exId === it.exId) { prev.varId = it.varId; prev.sets += it.sets.length; continue; }
    out.push({ exId: it.exId, varId: it.varId, sets: it.sets.length, rmin: it.t?.rmin ?? null, rmax: it.t?.rmax ?? null, rest: it.rest || null, note: it.t?.note || '' });
  }
  return out;
}
async function flowToPlan(planId, dayId, flow) {
  const p = D.plans.find(x => x.id === planId), d = p && p.days.find(x => x.id === dayId);
  if (!d) { toast('Dieser Plan wurde gelöscht'); return false; }
  if (!await ask('Plan aktualisieren?', `Der Trainingstag «${esc(d.name)}» erhält ${flow.length} Übungen in der Reihenfolge dieser Einheit.`, 'Im Plan speichern')) return false;
  d.items = flow.map(f => ({ id: uid(), ...f }));
  await save(); toast('Plan gespeichert'); return true;
}

/* ---------- Diagramme ---------- */
function drawCharts() {
  for (const el of document.querySelectorAll('.fig[data-ch]')) {
    const c = U.charts[el.dataset.ch]; if (!c) continue;
    const W = el.clientWidth, H = el.clientHeight; if (!W) continue;
    let s = '';
    if (c.spark) {
      const ps = c.spark, vs = ps.map(p => p.v); let lo = Math.min(...vs), hi = Math.max(...vs); if (hi - lo < 0.5) { lo -= 1; hi += 1; }
      const t0 = ps[0].t, t1 = ps[ps.length - 1].t, P = 5;
      const X = t => P + (t1 === t0 ? (W - 2 * P) / 2 : (t - t0) / (t1 - t0) * (W - 2 * P)), Y = v => H - P - (v - lo) / (hi - lo) * (H - 2 * P);
      s = `<polyline class="lne" points="${ps.map(p => X(p.t) + ',' + Y(p.v)).join(' ')}"/>` + [ps[0], ps[ps.length - 1]].map(p => `<circle class="dot" cx="${X(p.t)}" cy="${Y(p.v)}" r="4"/>`).join('');
    } else if (c.bk) {
      const L = 34, R = 6, T = 12, B = 22, w = W - L - R, h = H - T - B;
      const raw = Math.max(1, ...c.bk.map(b => b.v)), stepV = raw <= 60 ? 15 : raw <= 180 ? 30 : raw <= 480 ? 60 : 120, mx = Math.ceil(raw / stepV) * stepV;
      const n = c.bk.length, bw = w / n, gap = Math.min(6, bw * .25);
      for (let v = 0; v <= mx; v += stepV) { const y = T + h - v / mx * h; s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${v}</text>`; }
      c.bk.forEach((b, i) => {
        const bh = b.v / mx * h, x = L + i * bw + gap / 2, bwid = Math.max(2, bw - gap);
        if (b.v) s += `<path class="bar${c.sel === i ? ' sel' : c.sel != null ? ' dim' : ''}" d="M${x},${T + h}V${T + h - bh + Math.min(4, bh)}q0,-4 4,-4h${bwid - 8}q4,0 4,4V${T + h}Z"/>`;
        s += `<rect class="hit" x="${L + i * bw}" y="${T}" width="${bw}" height="${h + B}" data-a="barTap" data-i="${i}"/>`;
      });
      const step = Math.ceil(n / Math.max(2, Math.floor(w / 54)));
      c.bk.forEach((b, i) => { if (i % step === 0) s += `<text x="${L + i * bw + bw / 2}" y="${H - 5}" text-anchor="middle">${esc(b.l)}</text>`; });
    } else if (c.pts) {
      const L = 30, R = 8, T = 10, B = 22, w = W - L - R, h = H - T - B;
      const ps = c.pts, vs = ps.map(p => p.v);
      let lo = Math.min(...vs), hi = Math.max(...vs); if (hi - lo < 1) { lo -= 1; hi += 1; } const padv = (hi - lo) * .12; lo -= padv; hi += padv;
      const t0 = ps[0].t, t1 = ps[ps.length - 1].t || t0 + 1;
      const X = t => L + (t1 === t0 ? w / 2 : (t - t0) / (t1 - t0) * w), Y = v => T + h - (v - lo) / (hi - lo) * h;
      for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * i / 3, y = Y(v); s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${Math.round(v)}</text>`; }
      s += `<polyline class="lne" points="${ps.map(p => X(p.t) + ',' + Y(p.v)).join(' ')}"/>`;
      s += ps.map(p => `<circle class="dot" cx="${X(p.t)}" cy="${Y(p.v)}" r="4"><title>${fmtDate(p.t)}: ${fmtN(p.v, 1)} kg</title></circle>`).join('');
      s += `<text x="${L}" y="${H - 6}">${fmtDate(t0, false)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fmtDate(t1, false)}</text>`;
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.label || 'Diagramm')}"><title>${esc(c.label || 'Diagramm')}</title>${s}</svg>`;
  }
}
const chartRO = new ResizeObserver(() => drawCharts());
chartRO.observe(document.documentElement);

/* ---------- Fotos ---------- */
function resizeImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', .8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Bild konnte nicht gelesen werden')); };
    img.src = url;
  });
}
async function savePhotos() { await KV.set('photos', U.photos); }

/* ---------- Export / Import ---------- */
async function exportData() {
  const name = 'fittrack-sicherung-' + isoDay(Date.now()) + '.json';
  const blob = new Blob([JSON.stringify({ app: 'fittrack', v: 1, exported: new Date().toISOString(), data: D, photos: U.photos })], { type: 'application/json' });
  let ok = false;
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Fittrack-Sicherung' }); ok = true; }
  } catch (e) { if (e.name === 'AbortError') return; }
  if (!ok) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  D.lastExport = Date.now(); await save(); render(); toast('Sicherung erstellt');
}
async function importData(file) {
  try {
    const o = JSON.parse(await file.text());
    if (!['fittrack', 'satzbuch'].includes(o.app) || !o.data || !Array.isArray(o.data.sessions)) throw new Error('Keine Fittrack-Sicherung');
    if (!await ask('Sicherung wiederherstellen?', `${o.data.sessions.length} Trainings und ${(o.data.plans || []).length} Pläne vom ${esc(fmtDay(Date.parse(o.exported) || Date.now()))}. Die aktuellen Daten auf diesem Gerät werden ersetzt.`, 'Wiederherstellen', true)) return;
    D = migrate(o.data); U.photos = o.photos || {}; applyTheme();
    await save(); await savePhotos(); U.stack = []; render(); toast('Daten wiederhergestellt');
    if (D.active) openWork();
  } catch (e) { ask('Wiederherstellung fehlgeschlagen', esc(e.message), 'OK', false, ''); }
}

/* ---------- Ereignisse ---------- */
const A = {
  tab: d => setTab(d.t), back, sheetClose: closeSheet,
  sheetBg: (d, el, ev) => { if (ev.target === el) closeSheet(); },
  start: d => startTraining(d.p, d.d), startFree: () => startTraining(null, null), openWork,
  newPlan: () => { const p = { id: uid(), name: 'Neuer Plan', days: [{ id: uid(), name: 'Trainingstag A', items: [] }] }; D.plans.push(p); save(); nav('plan', { id: p.id }); },
  editPlan: d => nav('plan', { id: d.id }),
  planDel: async d => { if (!await ask('Plan löschen?', 'Abgeschlossene Trainings bleiben im Verlauf erhalten.', 'Löschen', true)) return; D.plans = D.plans.filter(p => p.id !== d.p); save(); back(); },
  dayAdd: d => { const p = D.plans.find(x => x.id === d.p); p.days.push({ id: uid(), name: 'Trainingstag ' + String.fromCharCode(65 + p.days.length), items: [] }); save(); render(); },
  dayDel: async d => { if (!await ask('Trainingstag löschen?', '', 'Löschen', true)) return; const p = D.plans.find(x => x.id === d.p); p.days = p.days.filter(x => x.id !== d.d); save(); render(); },
  dayMove: d => { const p = D.plans.find(x => x.id === d.p), i = p.days.findIndex(x => x.id === d.d), j = i + +d.dir; if (j < 0 || j >= p.days.length) return; [p.days[i], p.days[j]] = [p.days[j], p.days[i]]; save(); render(); },
  itemAdd: d => pickExercise('Übung hinzufügen', id => { const day = findDay(d); day.items.push({ id: uid(), exId: id, varId: varIds(id)[0], sets: 3, rmin: 8, rmax: 12 }); save(); closeSheet(); render(); }),
  itemReplace: d => pickExercise('Übung ersetzen', id => { const it = findDay(d).items.find(x => x.id === d.i); it.exId = id; it.varId = varIds(id)[0]; save(); closeSheet(); render(); }),
  itemStep: d => { const it = findDay(d).items.find(x => x.id === d.i);
    if (d.k === 'rest') it.rest = Math.max(30, Math.min(300, (it.rest || restDefault(it.exId)) + 15 * +d.n));
    else it[d.k] = Math.max(1, Math.min(10, (it[d.k] || 0) + +d.n));
    save(); render(); },
  itemDel: async d => { const day = findDay(d), it = day.items.find(x => x.id === d.i); if (!await ask('Übung entfernen?', esc(exName(it.exId)) + ' wird aus diesem Trainingstag entfernt.', 'Entfernen', true)) return; day.items = day.items.filter(x => x.id !== d.i); save(); render(); },
  itemMove: d => { const day = findDay(d), i = day.items.findIndex(x => x.id === d.i), j = i + +d.dir; if (j < 0 || j >= day.items.length) return; [day.items[i], day.items[j]] = [day.items[j], day.items[i]]; save(); render(); },
  libg: d => { U.lib.g = d.v; render(); }, libe: d => { U.lib.e = d.v; render(); },
  pkg: d => { U.pick.g = d.v; drawSheet(); }, pke: d => { U.pick.e = d.v; drawSheet(); },
  pkSel: d => U.pick.cb(d.id),
  exOpen: d => nav('exercise', { id: d.id }), exEdit: d => nav('exEdit', { id: d.id }), exNew: () => nav('exEdit', {}),
  exKey: d => { U.exKey[d.ex] = d.k; render(); },
  exReset: d => { delete D.exo[d.id]; save(); back(); },
  exDel: async d => { if (!await ask('Übung löschen?', 'Vergangene Trainings bleiben mit ihrem gespeicherten Namen erhalten.', 'Löschen', true)) return; const x = D.cex.find(c => c.id === d.id); if (x) x.del = true; save(); U.stack = []; render(); },
  devices: () => nav('devices'), devEdit: d => nav('devEdit', { id: d.id }), devNew: d => nav('devEdit', { ex: d.ex }),
  devDel: async d => { if (!await ask('Gerät löschen?', 'Vergangene Trainings bleiben erhalten.', 'Löschen', true)) return; const x = D.cdev.find(c => c.id === d.id); if (x) x.del = true; save(); back(); },
  photoDel: async d => { delete U.photos[d.key]; await savePhotos(); render(); drawWork(); },
  sessOpen: d => nav('session', { id: d.id }),
  sessDel: async d => { if (!await ask('Training löschen?', 'Das Training wird endgültig aus dem Verlauf entfernt.', 'Löschen', true)) return; D.sessions = D.sessions.filter(s => s.id !== d.id); save(); back(); },
  doneSummary: () => { U.summary = null; U.stack = []; render(); },
  flowToPlan: async () => { const s = U.summary; if (await flowToPlan(s.planId, s.dayId, s.flow)) { s.changed = false; render(); } },
  period: d => { U.dash.p = d.v; render(); },
  gainRate: d => { U.dash.rate = d.v; render(); },
  barTap: d => { const c = U.charts.bars; if (!c) return; const i = +d.i; c.sel = c.sel === i ? null : i; drawCharts(); const b = c.bk[i], ro = $('#ro-bars'); if (ro) ro.textContent = c.sel == null ? 'Tippe auf einen Balken für Details.' : `${b.d}: ${b.n} ${b.n === 1 ? 'Einheit' : 'Einheiten'} · ${b.v} min`; },
  heatTap: (d, el) => { for (const x of document.querySelectorAll('.hc.on')) x.classList.remove('on'); el.classList.add('on'); const ro = $('#ro-heat'); if (ro) ro.textContent = el.getAttribute('aria-label'); },
  export: exportData,
  update: async () => {
    if (!navigator.onLine) { toast('Kein Internet. Prüfe später noch einmal.'); return; }
    toast('Suche nach Updates …');
    try {
      const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
      const r = await fetch('app.js', { cache: 'no-store' }), t = await r.text(), m = /VERSION = '([\d.]+)'/.exec(t);
      if (m && m[1] !== VERSION) { toast('Version ' + m[1] + ' wird geladen …'); await save(); setTimeout(() => location.reload(), 600); }
      else toast('Fittrack ist aktuell (' + VERSION + ')');
    } catch (e) { toast('Update-Prüfung fehlgeschlagen'); }
  },
  wipe: async () => { if (!await ask('Alle Daten löschen?', 'Pläne, Trainings, Aufgaben, Geräte-Einstellungen und Fotos werden von diesem Gerät entfernt.' + (U.bk && U.bk.on ? ' Die automatische Sicherung wird pausiert, damit die Sicherungen auf dem Server erhalten bleiben.' : ' Exportiere vorher eine Sicherung.'), 'Endgültig löschen', true)) return; if (U.bk && U.bk.on) { U.bk = { on: false, code: U.bk.code, paused: true }; await KV.set('backup', U.bk); } D = fresh(); U.photos = {}; applyTheme(); await save(); await savePhotos(); U.stack = []; render(); },
  // Training
  workMin: closeWork, workList: () => openSheet(workSheetList), details: (d, el, ev) => { if (ev.target.closest('.wtop')) return; openSheet(workSheetDetails); },
  workAdd: () => pickExercise('Übung hinzufügen', addItem), workReplace: () => pickExercise('Übung ersetzen (nur diese Einheit)', replaceCur),
  goItem: d => { D.active.idx = +d.i; closeSheet(); save(); drawWork(); },
  itMove: d => { const a = D.active, i = +d.i, j = i + +d.dir; if (j < 0 || j >= a.items.length) return; const cur = a.items[a.idx]; [a.items[i], a.items[j]] = [a.items[j], a.items[i]]; a.idx = a.items.indexOf(cur); a.changed = true; save(); drawSheet(); drawWork(); },
  itDel: async d => { const a = D.active, it = a.items[+d.i]; if (it.sets.some(s => s.done) && !await ask('Übung entfernen?', 'Bereits bestätigte Sätze dieser Übung werden nicht gespeichert.', 'Entfernen', true)) return; a.items.splice(+d.i, 1); a.idx = Math.max(0, Math.min(a.idx, a.items.length - 1)); a.changed = true; save(); if (U.sheet) { if (a.items.length && U.sheet.render === workSheetList) drawSheet(); else closeSheet(); } drawWork(); },
  flowToPlanLive: async () => { const a = D.active; if (await flowToPlan(a.planId, a.dayId, flowOf(a))) { a.changed = false; save(); drawSheet(); } },
  finish: finishWork,
  discard: async () => { if (!await ask('Training verwerfen?', 'Die Einheit und alle erfassten Sätze werden nicht gespeichert.', 'Verwerfen', true)) return; D.active = null; closeSheet(); await save(); closeWork(); },
  exPrev: () => { if (D.active.idx > 0) { D.active.idx--; save(); drawWork(); } },
  exNext: () => { if (D.active.idx < D.active.items.length - 1) { D.active.idx++; save(); drawWork(); } },
  noop: () => { },
  pickMode: d => { U.mode = d.v; if (d.v === 'sport') U.sportView = 'games'; if (d.v === 'life' && U.lfView === 'settings') U.lfView = 'week'; const el = $('#chooser'); if (el) el.hidden = true; U.stack = []; if (d.v === 'gym') U.tab = 'training'; render(); window.scrollTo(0, 0); if (d.v === 'sport') loadSport(); },
  toSport: () => { closeSheet(); U.mode = 'sport'; render(); window.scrollTo(0, 0); loadSport(); },
  toGym: () => { closeSheet(); U.mode = 'gym'; U.stack = []; U.tab = 'training'; render(); window.scrollTo(0, 0); },
  sportF: d => { U.sportF = d.v; renderSport(); },
  subCal: () => { D.settings.sportSub = true; save(); setTimeout(() => { if (U.mode === 'sport') renderSport(); }, 800); },
  copyCal: async () => { const u = calUrl(); try { await navigator.clipboard.writeText(u); toast('Link kopiert'); } catch (e) { toast(u, { ms: 8000 }); } },
  weigh: d => weighSheet(null, d.sid), weighEdit: d => weighSheet(d.id), weights: () => { U.hist = 'w'; setTab('verlauf'); },
  histSeg: d => { U.hist = d.v; render(); },
  theme: d => { D.settings.theme = d.v; applyTheme(); save(); render(); },
  weighSkip: d => { const s = D.sessions.find(x => x.id === d.sid); if (s) s.noWeigh = true; save(); render(); },
  wDel: async d => { if (!await ask('Eintrag löschen?', '', 'Löschen', true)) return; D.weights = D.weights.filter(w => w.id !== d.id); await save(); closeSheet(); render(); },
  restAdj: d => { const a = D.active; if (!a.restEnd) return; a.restEnd += +d.n * 1000; if (a.restEnd > Date.now()) a.restAlerted = false; save(); restTick(); },
  restSkip: () => { D.active.restEnd = null; save(); const b = $('#restBox'); if (b) b.remove(); },
  restItem: d => { const it = curItem(); it.rest = Math.max(30, Math.min(300, (it.rest || restDefault(it.exId)) + 15 * +d.n)); D.active.changed = true; save(); drawSheet(); drawWork(); },
  setupEdit: () => { const it = curItem(), k = setupKey(it); openSheet(() => `<div class="sh"><h2>Einstellung am Gerät</h2><button class="btn ghost" data-a="sheetClose">Schliessen</button></div>
    <p class="sm mut" style="margin-top:0">${esc(exName(it.exId))}${it.varId !== 'std' ? ' · ' + esc(varLabel(it.varId)) : ''}. Wird bei jedem Training an diesem Gerät angezeigt.</p>
    <form id="setupForm" data-key="${k}" class="stack"><input class="inp" name="setup" value="${esc(D.setup[k] || '')}" placeholder="z. B. Sitz 4, Lehne 2, Griff unten" autocomplete="off" enterkeyhint="done"><button class="btn pri lg blk" type="submit">Speichern</button></form>`); setTimeout(() => $('#setupForm input')?.focus(), 50); },
  goalAdj: d => { D.settings.weekGoal = Math.max(1, Math.min(7, (D.settings.weekGoal || 3) + +d.n)); save(); render(); },
  switchVar: d => switchVar(d.v), adopt: d => adoptLast(d.up ? +d.up : null, !!d.other),
  selSet: d => { const it = curItem(); it.sel = d.id; drawWork(); },
  selNew: () => { const it = curItem(); it.sel = 'new'; it.draft = null; draftOf(it); drawWork(); },
  inc: d => {
    const it = curItem(), e = getEx(it.exId) || {}, s = selSet(it) || draftOf(it);
    if (d.f === 'w') { const st = +D.settings.step[e.eq] || 1; s.w = Math.max(0, r2((s.w ?? 0) + st * +d.d)); }
    else s.r = Math.max(0, (s.r ?? 0) + +d.d);
    if (s === it.draft) s.edited = true;
    save(); drawWork();
  },
  setConfirm: confirmSet,
  setOk: () => { const it = curItem(); it.sel = null; selSet(it); save(); drawWork(); },
  setDel: async () => { const it = curItem(), s = selSet(it); if (!s) return; if (s.done && !await ask('Satz löschen?', fmtSet(s), 'Löschen', true)) return; it.sets = it.sets.filter(x => x.id !== s.id); it.sel = null; save(); drawWork(); }
};
Object.assign(A, {
  review: () => { hideChooser(); closeSheet(); U.mode = 'app'; U.appView = 'review'; U.rvWeek = null; render(); window.scrollTo(0, 0); if (!U.sportX) loadSportExtra(); if (!U.sport) loadSport(); },
  rvWeek: d => { U.rvWeek = addDays(U.rvWeek || reviewWeek(), 7 * +d.n); render(); },
  rvPlan: d => { U.mode = 'life'; U.lfView = 'week'; U.lfWeek = d.w; render(); planSheet(d.w); },
  plates: () => openSheet(plateSheet),
  plateBar: d => { D.settings.plates.bar = +d.v; save(); drawSheet(); drawWork(); },
  sportTab: d => { U.sportTab = d.v; renderSport(); },
  lfStart: d => { const [id] = d.k.split('|'), t = D.life.tasks.find(x => x.id === id); closeSheet(); U.mode = 'gym'; U.tab = 'training'; U.stack = []; render(); const [p, dd] = ((t && t.pday) || '').split('|'); if (p && D.plans.some(x => x.id === p)) startTraining(p, dd); },
  bkOn: async () => { U.bk = { on: true, code: (U.bk && U.bk.code) || newCode() }; await KV.set('backup', U.bk); render(); backupRun(true); },
  bkOff: async () => { if (!await ask('Automatische Sicherung ausschalten?', 'Bereits gespeicherte Sicherungen werden nach 7 Tagen gelöscht.', 'Ausschalten', true)) return; U.bk = { on: false, code: U.bk.code }; await KV.set('backup', U.bk); render(); },
  bkNow: async () => { toast('Sicherung läuft …'); await backupRun(true); toast(U.bk.err || 'Gesichert'); },
  bkCopy: async () => { try { await navigator.clipboard.writeText(U.bk.code); toast('Code kopiert'); } catch (e) { toast(U.bk.code, { ms: 9000 }); } },
  bkRestore: () => { U.bkR = {}; openSheet(restoreSheet); },
  bkPick: async d => {
    const R = U.bkR;
    if (!await ask('Sicherung wiederherstellen?', `Stand vom ${esc(dLong(d.d))}. Die aktuellen Daten auf diesem Gerät werden ersetzt.`, 'Wiederherstellen', true)) return;
    try {
      const o = await backupFetch(R.code, d.d);
      if (!o || !o.data || !Array.isArray(o.data.sessions)) throw new Error('Ungültige Sicherung');
      D = migrate(o.data); U.photos = o.photos || {}; applyTheme(); await save(); await savePhotos();
      U.bk = { on: true, code: normCode(R.code) }; await KV.set('backup', U.bk);
      closeSheet(); render(); toast('Daten wiederhergestellt');
    } catch (e) { R.err = e.message || String(e); drawSheet(); }
  },
  home: () => { closeSheet(); U.stack = []; showChooser(true); window.scrollTo(0, 0); },
  inbox: () => { hideChooser(); closeSheet(); U.mode = 'app'; U.appView = 'inbox'; render(); window.scrollTo(0, 0); },
  appSet: () => { hideChooser(); closeSheet(); U.mode = 'app'; U.appView = 'settings'; render(); window.scrollTo(0, 0); },
  inboxOpen: d => { const x = (U.inbox || []).find(y => y.id === d.id); if (x) { x.read = !x.read; inboxSave(); render(); } },
  inboxAll: () => { for (const x of U.inbox || []) x.read = true; inboxSave(); render(); toast('Alle Mitteilungen gelesen'); },
  inboxClear: async () => { if (!await ask('Liste leeren?', 'Alle Mitteilungen werden aus der Übersicht entfernt.', 'Leeren', true)) return; U.inbox = []; await inboxSave(); render(); },
  goSet: d => { hideChooser(); U.stack = []; if (d.v === 'gym') { U.mode = 'gym'; U.tab = 'mehr'; } else if (d.v === 'sport') { U.mode = 'sport'; U.sportView = 'settings'; loadSport(); } else { U.mode = 'life'; U.lfView = 'settings'; } render(); window.scrollTo(0, 0); },
  sportView: d => { U.sportView = d.v; renderSport(); window.scrollTo(0, 0); },
  toLife: () => { closeSheet(); U.mode = 'life'; const el = $('#chooser'); if (el) el.hidden = true; render(); window.scrollTo(0, 0); },
  lfView: d => { U.lfView = d.v; renderLife(); window.scrollTo(0, 0); },
  lfWeek: d => { const today = isoDay(Date.now()); if (+d.n === 0) { U.lfWeek = monOf(today); U.lfDay = today; } else { U.lfWeek = addDays(U.lfWeek, 7 * +d.n); U.lfDay = null; } renderLife(); },
  lfGo: d => { const b = $('#lfBoard'); if (!b) return; const i = +d.i, c = b.children[i]; b.scrollTo({ left: c.offsetLeft - b.children[0].offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); markDay(i); },
  lfDone: d => { lifeToggle(d.k); if (d.close) closeSheet(); renderLife(); },
  lfOpen: d => occSheet(d.k),
  lfNew: d => lifeSheet(null, d.d ? { date: d.d } : {}),
  lfEdit: d => { const t = D.life.tasks.find(x => x.id === d.id); if (t) { closeSheet(); lifeSheet(t); } },
  lfIdea: d => { const x = LIDEAS[+d.i]; lifeSheet(null, { ...x, days: [...(x.days || [])] }); },
  lfDel: async d => {
    const L = D.life, t = L.tasks.find(x => x.id === d.id); if (!t) return;
    if (!await ask('Aufgabe löschen?', t.cal ? 'Sie steht bereits im Kalender. Lösch den Eintrag dort bitte von Hand.' : (t.kind === 'repeat' ? 'Alle Wiederholungen werden entfernt.' : ''), 'Löschen', true)) return;
    L.tasks = L.tasks.filter(x => x !== t);
    for (const m of [L.done, L.skip]) for (const k of Object.keys(m)) if (k.startsWith(t.id + '|')) delete m[k];
    await save(); closeSheet(); renderLife(); toast('Aufgabe gelöscht');
  },
  lfMove: d => { const t = D.life.tasks.find(x => x.id === d.id); if (!t) return; t.date = d.d; save(); closeSheet(); renderLife(); toast('Verschoben auf ' + dLong(d.d)); },
  lfSkip: d => { D.life.skip[d.k] = 1; save(); closeSheet(); renderLife(); toast('Für dieses Mal ausgelassen'); },
  lfPlan: d => planSheet(d.w),
  lfCal: d => lifeCal(!!d.share, !!d.all),
  lfPushOn: pushOn, lfPushOff: async () => { if (await ask('Push ausschalten?', 'Erinnerungen kommen dann nur noch über den Kalender.', 'Ausschalten', true)) pushOff(); }, lfPushTest: () => pushTest(),
  lfClean: async () => { const L = D.life, today = isoDay(Date.now()), old = L.tasks.filter(t => t.kind === 'once' && t.date < today); if (!await ask('Vergangene Aufgaben entfernen?', `${old.length} einmalige ${old.length === 1 ? 'Aufgabe' : 'Aufgaben'} vor heute.`, 'Entfernen', true)) return; const ids = new Set(old.map(t => t.id)); L.tasks = L.tasks.filter(t => !ids.has(t.id)); for (const k of Object.keys(L.done)) if (ids.has(k.split('|')[0])) delete L.done[k]; await save(); renderLife(); }
});
const findDay = d => D.plans.find(x => x.id === d.p).days.find(x => x.id === d.d);

const C = {
  libq: v => { U.lib.q = v; $('#libList').innerHTML = libList(U.lib, 'exOpen'); },
  pkq: v => { U.pick.q = v; $('#pkList').innerHTML = libList(U.pick, 'pkSel'); },
  planName: (v, d) => { D.plans.find(p => p.id === d.id).name = v; saveSoon(); },
  dayName: (v, d) => { findDay(d).name = v; saveSoon(); },
  itemVar: (v, d) => { findDay(d).items.find(x => x.id === d.i).varId = v; save(); },
  itemNote: (v, d) => { findDay(d).items.find(x => x.id === d.i).note = v.trim(); save(); },
  itemNum: (v, d) => { const n = num(v); findDay(d).items.find(x => x.id === d.i)[d.k] = n == null ? null : Math.round(n); saveSoon(); },
  gainSel: v => { U.dash.sel = v; render(); },
  dFrom: v => { U.dash.from = v; render(); }, dTo: v => { U.dash.to = v; render(); },
  sound: (v, d, el) => { D.settings.sound = el.checked; save(); },
  hypPct: v => { const n = num(v); if (n != null && n >= 0 && n <= 200) { D.settings.hyp = n; saveSoon(); } },
  step: (v, d) => { const n = num(v); if (n > 0) { D.settings.step[d.k] = n; saveSoon(); } },
  w: v => { const it = curItem(), s = selSet(it) || draftOf(it); s.w = num(v); if (s === it.draft) s.edited = true; saveSoon(); updHint(); },
  r: v => { const it = curItem(), s = selSet(it) || draftOf(it); const n = num(v); s.r = n == null ? null : Math.round(n); if (s === it.draft) s.edited = true; saveSoon(); },
  hypItem: (v, d, el) => { const it = curItem(); it.hyp = el.checked; for (const s of it.sets) { s.h = el.checked; if (s.done) s.p = s.h ? (s.p || D.settings.hyp) : 0; } if (it.draft) it.draft.h = el.checked; save(); drawWork(); },

  photo: async (v, d, el) => { const f = el.files && el.files[0]; if (!f) return; try { U.photos[d.key] = await resizeImage(f); await savePhotos(); toast('Foto gespeichert'); if (U.sheet) drawSheet(); render(); drawWork(); } catch (e) { toast(e.message); } },
  import: (v, d, el) => { const f = el.files && el.files[0]; if (f) importData(f); el.value = ''; }
};
Object.assign(C, {
  sportPush: (v, d, el) => { const P = D.settings.sportPush, c = new Set(P.comps); if (el.checked) c.add(d.k); else c.delete(d.k); P.comps = [...c]; save(); },
  sportLead: v => { D.settings.sportPush.lead = +v; save(); },
  plateHave: (v, d, el) => { const h = new Set(D.settings.plates.have); if (el.checked) h.add(+d.k); else h.delete(+d.k); D.settings.plates.have = [...h].sort((a, b) => b - a); save(); },
  plateBarIn: v => { const n = num(v); if (n != null && n >= 0 && n < 100) { D.settings.plates.bar = n; save(); } },
  review: (v, d, el) => { D.settings.review = el.checked; save(); },
  sportShow: (v, d, el) => { const h = new Set(D.settings.sportHide || []); if (el.checked) h.delete(d.k); else h.add(d.k); D.settings.sportHide = [...h]; save(); renderSport(); },
  lfCalAlarm: (v, d, el) => { D.life.calAlarm = el.checked; save(); renderLife(); },
  lfPlanOn: (v, d, el) => { D.life.plan.on = el.checked; save(); renderLife(); },
  lfPlanDay: v => { D.life.plan.day = +v; save(); renderLife(); },
  lfPlanTime: v => { if (/^\d\d:\d\d$/.test(v)) { D.life.plan.time = v; save(); renderLife(); } }
});
function updHint() {
  const it = curItem(), s = selSet(it) || draftOf(it), el = $('.hinfo');
  { const pl = $('#plSum'), b = plateBase(it); if (pl && b != null) pl.textContent = plateText(plateCalc(s.w, b)); }
  if (el && s.h) el.textContent = s.w > 0 ? `${fmtN(s.w)} kg Basisgewicht · ${fmtN(ecc(s.w, s.done ? s.p : D.settings.hyp))} kg beim Zurückführen` : '';
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (!f) return;
  if (el.tagName === 'BUTTON' || el.dataset.a === 'sheetBg' || el.dataset.a === 'details') { if (el.dataset.a !== 'sheetBg') ev.preventDefault(); }
  f(el.dataset, el, ev);
});
const onField = ev => {
  const el = ev.target.closest('[data-c]'); if (!el) return;
  const k = el.dataset.c, f = C[k]; if (!f) return;
  const live = ['libq', 'pkq', 'w', 'r', 'planName', 'dayName', 'itemNum', 'hypPct', 'step'];
  if (ev.type === 'input' && !live.includes(k)) return;
  if (ev.type === 'change' && live.includes(k) && !['itemNum'].includes(k)) return;
  f(el.value, el.dataset, el);
};
document.addEventListener('input', onField);
document.addEventListener('change', onField);
document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' && ev.target.id === 'inW') { ev.preventDefault(); $('#inR')?.focus(); }
  else if (ev.key === 'Enter' && ev.target.id === 'inR') { ev.preventDefault(); ev.target.blur(); }
  else if (ev.key === 'Escape' && U.sheet) closeSheet();
});
document.addEventListener('focusout', ev => { if (ev.target.id === 'inW' || ev.target.id === 'inR') setTimeout(() => { if (!document.activeElement || !['inW', 'inR'].includes(document.activeElement.id)) drawWork(); }, 0); });
document.addEventListener('submit', ev => { if (ev.target.id === 'lifeForm' || ev.target.id === 'planForm') { ev.preventDefault(); lifeSubmit(ev.target); } });
document.addEventListener('submit', async ev => {
  if (ev.target.id !== 'bkForm') return; ev.preventDefault();
  const R = U.bkR, code = normCode(new FormData(ev.target).get('code'));
  if (code.replace(/-/g, '').length !== 20) { R.err = 'Der Code hat 20 Zeichen (4 Blöcke à 5).'; R.code = code; drawSheet(); return; }
  Object.assign(R, { code, busy: true, err: null, list: null }); drawSheet();
  try { R.list = await backupList(code); } catch (e) { R.err = navigator.onLine ? 'Server nicht erreichbar (' + e.message + ')' : 'Kein Internet.'; }
  R.busy = false; drawSheet();
});
document.addEventListener('submit', async ev => {
  ev.preventDefault();
  const f = ev.target, fd = Object.fromEntries(new FormData(f)), id = f.dataset.id;
  if (f.id === 'wForm') {
    const kg = num(fd.kg), t = fd.t ? new Date(fd.t).getTime() : Date.now();
    if (!(kg >= 25 && kg <= 350)) { toast('Bitte ein Gewicht in kg eingeben'); return; }
    let w = id ? D.weights.find(x => x.id === id) : null;
    if (fd.sid) D.weights = D.weights.filter(x => x.sid !== fd.sid || x === w); // ein Eintrag pro Training
    if (!w) { w = { id: uid() }; D.weights.push(w); }
    Object.assign(w, { kg: r2(kg), t: isFinite(t) ? t : Date.now(), sid: fd.sid || null });
    D.weights.sort((a, b) => a.t - b.t);
    await save(); closeSheet(); render(); toast('Gewicht gespeichert: ' + fmtN(kg, 1) + ' kg'); return;
  }
  if (f.id === 'setupForm') {
    const v = (fd.setup || '').trim(); if (v) D.setup[f.dataset.key] = v; else delete D.setup[f.dataset.key];
    await save(); closeSheet(); drawWork(); return;
  }
  if (f.id === 'devForm') {
    const v = { brand: fd.brand.trim(), name: fd.name.trim(), number: fd.number.trim(), note: fd.note.trim(), ex: fd.ex || '', hyp: !!fd.hyp, plates: !!fd.plates, base: num(fd.base) || 0 };
    if (!v.name && !v.number) { toast('Bitte Name oder Nummer angeben'); return; }
    let did = id;
    if (id && BDEV[id]) D.devo[id] = v;
    else if (id) Object.assign(D.cdev.find(c => c.id === id), v);
    else { did = 'cd_' + uid(); D.cdev.push({ id: did, ...v }); }
    if ((fd.setup || '').trim()) D.setup['dev:' + did] = fd.setup.trim(); else delete D.setup['dev:' + did];
    await save(); toast('Gerät gespeichert'); back();
  } else if (f.id === 'exForm') {
    const v = { n: fd.n.trim(), en: fd.en.trim(), g: fd.g, m: fd.m.trim(), eq: fd.eq, c: fd.c.trim() };
    if (!v.n) { toast('Bitte einen Namen eingeben'); return; }
    if (id && BEX[id]) D.exo[id] = v;
    else if (id) Object.assign(D.cex.find(c => c.id === id), v, { photoFrom: fd.photoFrom || '' });
    else { const nid = 'cx_' + uid(); D.cex.push({ id: nid, ...v, photoFrom: fd.photoFrom || '' }); await save(); U.stack.pop(); nav('exercise', { id: nid }); return; }
    await save(); toast('Übung gespeichert'); back();
  }
});

/* ---------- Timer, Viewport, Lebenszyklus ---------- */
setInterval(() => { if (!D || !D.active) return; const t = fmtClock(Date.now() - D.active.start); for (const el of document.querySelectorAll('[data-tm]')) el.textContent = t; restTick(); }, 1000);
function vv() {
  const v = window.visualViewport; if (!v) return;
  document.documentElement.style.setProperty('--vvh', v.height + 'px');
  const w = $('#work'); if (w) w.style.top = v.offsetTop + 'px';
  document.documentElement.style.setProperty('--vvt', v.offsetTop + 'px');
  const ae = document.activeElement, typing = !!ae && (ae.id === 'inW' || ae.id === 'inR');
  const searching = !!ae && /^(libq|pkq)$/.test(ae.dataset ? ae.dataset.c || '' : '');
  const kbOpen = v.height < window.innerHeight - 100 || v.height < 450;
  document.documentElement.classList.toggle('kb', typing && kbOpen);
  document.documentElement.classList.toggle('kbs', searching && kbOpen);
}
document.addEventListener('focusin', () => setTimeout(vv, 0));
document.addEventListener('focusout', () => setTimeout(vv, 60));
if (window.visualViewport) { visualViewport.addEventListener('resize', vv); visualViewport.addEventListener('scroll', vv); }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') U.hiddenAt = Date.now();
  else if (U.hiddenAt && Date.now() - U.hiddenAt > 15 * 60e3 && D && !D.active && !U.workOpen) { closeSheet(); showChooser(true); if (U.mode === 'sport') loadSport(true); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && D) save(); else if (D && D.active) { for (const el of document.querySelectorAll('[data-tm]')) el.textContent = fmtClock(Date.now() - D.active.start); } });
window.addEventListener('pagehide', () => { if (D) save(); });
// Beim Zurückwechseln nach einer neuen Version suchen (iOS hält die App sonst lange auf dem alten Stand)
let updAt = Date.now();
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !D || !navigator.onLine || Date.now() - updAt < 5 * 60e3) return;
  updAt = Date.now();
  try {
    const r = await fetch('app.js', { cache: 'no-store' }); if (!r.ok) return;
    const m = /VERSION = '([\d.]+)'/.exec(await r.text());
    if (m && m[1] !== VERSION && !D.active && !U.sheet && !U.reloading) { U.reloading = true; await save(); location.reload(); }
  } catch (e) { }
});
window.addEventListener('online', () => pushSync(true));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && D) { inboxLoad().then(() => { if (U.mode === 'app' && U.appView === 'inbox') render(); }); lifeTick(); pushSync(); if (U.mode === 'life' && !U.sheet) renderLife(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'inbox') { inboxLoad().then(() => { if (U.mode === 'app' && U.appView === 'inbox') render(); }); return; } if (e.data && e.data.type === 'open' && D && !D.active && /ansicht=rueckblick/.test(e.data.url || '')) { A.review(); return; }
  if (e.data && e.data.type === 'open' && D && !D.active && /modus=sport/.test(e.data.url || '')) { hideChooser(); closeSheet(); U.mode = 'sport'; render(); loadSport(); return; }
  if (e.data && e.data.type === 'open' && D && !D.active) { U.mode = 'life'; const el = $('#chooser'); if (el) el.hidden = true; closeSheet(); render(); } });

function applyTheme() {
  const t = (D && D.settings.theme) || 'auto', root = document.documentElement;
  if (t === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = t;
  for (const m of document.querySelectorAll('meta[name=theme-color]')) {
    if (!m.dataset.media) m.dataset.media = m.getAttribute('media') || '';
    if (t === 'auto') m.setAttribute('media', m.dataset.media);
    else { m.setAttribute('media', 'all'); m.setAttribute('content', t === 'dark' ? '#0c0d0f' : '#ffffff'); }
  }
  if (t === 'auto') { const ms = document.querySelectorAll('meta[name=theme-color]'); if (ms[0]) ms[0].setAttribute('content', '#ffffff'); if (ms[1]) ms[1].setAttribute('content', '#0c0d0f'); }
}
async function boot() {
  await KV.open();
  let d = null;
  try { d = await KV.get('data'); } catch (e) { }
  D = migrate(d || fresh());
  applyTheme();
  if (!d) await save();
  try { U.photos = (await KV.get('photos')) || {}; } catch (e) { U.photos = {}; }
  try { U.push = (await KV.get('push')) || null; } catch (e) { U.push = null; }
  await inboxLoad();
  try { U.bk = (await KV.get('backup')) || null; } catch (e) { U.bk = null; }
  render(); vv();
  if (D.active) { U.mode = 'gym'; openWork(); toast('Training wiederhergestellt · gestartet ' + fmtTime(D.active.start)); }
  else if (new URLSearchParams(location.search).get('ansicht') === 'rueckblick') A.review();
  else showChooser();
  setTimeout(() => backupRun(), 4000);
  if (navigator.storage && navigator.storage.persist) {
    try { const p = await navigator.storage.persisted() || await navigator.storage.persist(); U.persist = p; } catch (e) { }
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadCtrl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !U.reloading) { U.reloading = true; save().then(() => location.reload()); } });
    navigator.serviceWorker.register('sw.js').then(r => { U.swReg = r; }).catch(() => { });
    navigator.serviceWorker.ready.then(r => { U.swReg = r; if (U.mode === 'app' && !U.sheet) render(); }).catch(() => { });
    pushSync();
  }
}
const mo = new MutationObserver(() => { const el = $('#persist'); if (el && !el.textContent) el.textContent = U.persist ? 'Dauerhafter Speicher ist aktiv.' : 'Tipp: Als App zum Home-Bildschirm hinzufügen, damit iOS die Daten nicht automatisch entfernt.'; });
mo.observe(document.body, { childList: true, subtree: true });
window.SB = { get D() { return D; }, U, version: VERSION };
boot();
}
