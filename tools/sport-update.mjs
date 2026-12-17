// Fittrack Sport – holt kommende Spiele aus öffentlichen Quellen und schreibt
//   sport/events.json        (Liste für die App)
//   sport/fittrack-sport.ics (Abo-Kalender, Hinweis 1 Tag vorher)
// Läuft täglich als GitHub Action. Node 20+, keine Abhängigkeiten.
// Fällt eine Quelle aus, bleiben ihre bisherigen Spiele erhalten.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const OUT_DIR = new URL('../sport/', import.meta.url);
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports';
const UA = { 'User-Agent': 'Fittrack-Sport/1.0 (persoenlicher Spielkalender)' };
const DAY = 864e5;
const now = Date.now();
const HORIZON = now + 365 * DAY;
const DAYS_UCL = Number(process.env.UCL_DAYS || 220);

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, type = 'json') {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return type === 'json' ? await r.json() : await r.text();
    } catch (e) {
      if (i === 2) throw new Error(url + ': ' + e.message);
      await sleep(1500 * (i + 1));
    }
  }
}
const ymd = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
const upcoming = e => new Date(e.end || e.start).getTime() >= now - 3 * 3600e3 && new Date(e.start).getTime() <= HORIZON;

// ---------- Fussball (ESPN) ----------
function soccerEvent(e, src, comp) {
  const c = (e.competitions || [])[0] || {};
  const home = (c.competitors || []).find(x => x.homeAway === 'home'), away = (c.competitors || []).find(x => x.homeAway === 'away');
  const hn = home ? home.team.displayName : '', an = away ? away.team.displayName : '';
  const state = (c.status || e.status || {}).type ? (c.status || e.status).type.state : 'pre';
  if (state === 'post') return null;
  const start = new Date(e.date);
  return {
    id: 'espn-' + e.id, src, comp: comp || (e.league && e.league.name) || '',
    title: hn && an ? `${hn} – ${an}` : e.name, home: hn, away: an,
    start: start.toISOString(), end: new Date(start.getTime() + 2 * 3600e3).toISOString(),
    allDay: false, tbd: e.timeValid === false, venue: (c.venue && c.venue.fullName) || ''
  };
}
async function ucl() {
  const out = [];
  for (let i = 0; i < DAYS_UCL; i++) {
    const d = ymd(now + i * DAY);
    const j = await get(`${ESPN}/soccer/uefa.champions/scoreboard?dates=${d}`);
    for (const e of j.events || []) { const x = soccerEvent(e, 'ucl', 'Champions League'); if (x) out.push(x); }
    await sleep(250);
  }
  return out;
}
async function realMadrid() {
  const j = await get(`${ESPN}/soccer/all/teams/86/schedule?fixture=true`);
  const comp = n => /champions/i.test(n) ? 'Champions League' : /copa del rey/i.test(n) ? 'Copa del Rey' : /supercopa/i.test(n) ? 'Supercopa' : /laliga|la liga|spanish la/i.test(n) ? 'LaLiga' : n;
  return (j.events || []).map(e => soccerEvent(e, 'rma', comp((e.league && e.league.name) || ''))).filter(Boolean);
}

// ---------- Formel 1 (ESPN): Qualifying, Sprint, Rennen ----------
async function f1() {
  const out = [], y = new Date(now).getUTCFullYear();
  const want = { Qual: ['Qualifying', 75], SR: ['Sprint', 45], Race: ['Rennen', 120] };
  for (const year of [y, y + 1]) {
    const j = await get(`${ESPN}/racing/f1/scoreboard?dates=${year}`);
    for (const e of j.events || []) {
      for (const c of e.competitions || []) {
        const ab = c.type && c.type.abbreviation, w = want[ab];
        if (!w) continue;
        const start = new Date(c.date || c.startDate);
        out.push({
          id: `f1-${e.id}-${ab}`, src: 'f1', comp: 'Formel 1',
          title: `${w[0]} · ${e.name.replace(/^(Formula 1 |FORMULA 1 )/, '')}`,
          start: start.toISOString(), end: new Date(start.getTime() + w[1] * 60e3).toISOString(),
          allDay: false, tbd: c.timeValid === false, venue: (e.circuit && e.circuit.fullName) || ''
        });
      }
    }
  }
  return out;
}

// ---------- SC Bern (offizielle Kalenderdatei des Clubs) ----------
function zurichToUtc(y, mo, d, h, mi) {
  // lokale Zürcher Zeit -> UTC (Sommerzeit: letzter Sonntag März bis letzter Sonntag Oktober)
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const off = t => {
    const s = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Zurich', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(t));
    const g = k => +s.find(p => p.type === k).value;
    return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute')) - t;
  };
  return new Date(guess - off(guess));
}
function parseIcs(txt) {
  const lines = txt.replace(/\r\n[ \t]/g, '').split(/\r?\n/), out = [];
  let cur = null;
  for (const l of lines) {
    if (l === 'BEGIN:VEVENT') cur = {};
    else if (l === 'END:VEVENT') { if (cur) out.push(cur); cur = null; }
    else if (cur) { const i = l.indexOf(':'); if (i > 0) { const k = l.slice(0, i).split(';')[0]; if (!(k in cur)) cur[k] = l.slice(i + 1); } }
  }
  return out;
}
function icsDate(v) {
  const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(v || '');
  if (!m) return null;
  if (!m[4]) return { date: `${m[1]}-${m[2]}-${m[3]}`, allDay: true };
  const t = m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : zurichToUtc(+m[1], +m[2], +m[3], +m[4], +m[5]);
  return { t, allDay: false };
}
const icsText = s => (s || '').replace(/\\n/g, ' ').replace(/\\([,;\\])/g, '$1').trim();
async function scb() {
  const page = await get('https://www.scb.ch/national-league/saison/spielplan/', 'text');
  const links = [...new Set([...page.matchAll(/href="([^"]+\.ics)"/gi)].map(m => new URL(m[1], 'https://www.scb.ch/').href))];
  if (!links.length) throw new Error('Keine .ics-Datei auf der SCB-Spielplanseite gefunden');
  const out = [];
  for (const url of links) {
    for (const v of parseIcs(await get(url, 'text'))) {
      const s = icsDate(v.DTSTART), e = icsDate(v.DTEND);
      if (!s || s.allDay) continue;
      const sum = icsText(v.SUMMARY).replace(/\s*\((NL|CHL|Cup)\)\s*$/, '');
      const [home, away] = sum.split(/\s+-\s+/);
      out.push({
        id: 'scb-' + (v.UID || s.t.toISOString()), src: 'scb', comp: /CHL/.test(v.SUMMARY || '') ? 'Champions Hockey League' : 'National League',
        title: home && away ? `${home} – ${away}` : sum, home: home || '', away: away || '',
        start: s.t.toISOString(), end: (e && !e.allDay ? e.t : new Date(s.t.getTime() + 2.5 * 3600e3)).toISOString(),
        allDay: false, tbd: false, venue: icsText(v.LOCATION)
      });
    }
  }
  return out;
}

const NAMES = { SUI: 'Schweiz', SWE: 'Schweden', FIN: 'Finnland', CZE: 'Tschechien', SVK: 'Slowakei', GER: 'Deutschland', AUT: 'Österreich', LAT: 'Lettland', USA: 'USA', CAN: 'Kanada', NOR: 'Norwegen', DEN: 'Dänemark', SLO: 'Slowenien', UKR: 'Ukraine', HUN: 'Ungarn', KAZ: 'Kasachstan', FRA: 'Frankreich', GBR: 'Grossbritannien', ITA: 'Italien', POL: 'Polen' };

// ---------- Von Hand gepflegte Spiele (z. B. Eishockey-WM, sport/manual.json) ----------
async function manual() {
  const j = JSON.parse(await readFile(new URL('manual.json', OUT_DIR), 'utf8'));
  return (j.events || []).map(m => {
    const [d, t] = m.local.split('T'), [y, mo, da] = d.split('-').map(Number), [hh, mm] = t.split(':').map(Number);
    const s = zurichToUtc(y, mo, da, hh, mm);
    return { id: `${m.src}-${d.replace(/-/g, '')}-${m.a}${m.b}`, src: m.src, comp: m.comp, title: `${NAMES[m.a] || m.a} – ${NAMES[m.b] || m.b}`, home: NAMES[m.a] || m.a, away: NAMES[m.b] || m.b,
      start: s.toISOString(), end: new Date(s.getTime() + 2.5 * 3600e3).toISOString(), allDay: false, tbd: false, venue: m.venue || '' };
  });
}

// ---------- Euro Hockey Tour und WM, Schweiz (Programm des Verbands) ----------
async function eht() {
  let t = await get('https://www.sihf.ch/de/nationalteams/mens-national-team/programm/', 'text');
  t = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|tr|div|h\d|td|span)>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
  const L = t.split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out = [];
  let tour = null;
  for (let i = 0; i < L.length; i++) {
    const h = /^\d\d\.\d\d\.\d{4} - \d\d\.\d\d\.\d{4}:?\s*(.+)$/.exec(L[i]);
    if (h) {
      tour = /hockey games/i.test(h[1]) ? { src: 'eht', comp: 'Euro Hockey Tour · ' + h[1].replace(/\s+in\s+\w+(\s*\/\s*\w+)?$/, '').trim() }
        : /world championship/i.test(h[1]) ? { src: 'wm', comp: 'Eishockey-WM ' + ((/20\d\d/.exec(h[1]) || [''])[0]) } : null;
      continue;
    }
    if (!tour) continue;
    const d = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(L[i]);
    const tm = L[i + 1], game = L[i + 2], place = L[i + 3];
    if (!d || !/^([0-2]\d:\d\d|tbd)$/i.test(tm || '') || !/^[A-Z]{3}\s*-\s*[A-Z]{3}$/.test(game || '')) continue;
    if (!/SUI/.test(game)) continue;
    const [a, b] = game.split(/\s*-\s*/), title = `${NAMES[a] || a} – ${NAMES[b] || b}`;
    const id = `${tour.src}-${d[3]}${d[2]}${d[1]}-${a}${b}`;
    if (/tbd/i.test(tm)) {
      out.push({ id, src: tour.src, comp: tour.comp, title, home: NAMES[a] || a, away: NAMES[b] || b, start: `${d[3]}-${d[2]}-${d[1]}`, end: `${d[3]}-${d[2]}-${d[1]}`, allDay: true, tbd: true, venue: /tbd/i.test(place || '') ? '' : place || '' });
    } else {
      const [hh, mm] = tm.split(':').map(Number), s = zurichToUtc(+d[3], +d[2], +d[1], hh, mm);
      out.push({ id, src: tour.src, comp: tour.comp, title, home: NAMES[a] || a, away: NAMES[b] || b, start: s.toISOString(), end: new Date(s.getTime() + 2.5 * 3600e3).toISOString(), allDay: false, tbd: false, venue: place || '' });
    }
    i += 3;
  }
  return out;
}

// ---------- Kalenderdatei ----------
const esc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const utc = iso => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
function fold(line) { const out = []; let s = line; while (Buffer.byteLength(s) > 74) { let n = 74; while (Buffer.byteLength(s.slice(0, n)) > 74) n--; out.push(s.slice(0, n)); s = ' ' + s.slice(n); } out.push(s); return out.join('\r\n'); }
const LABEL = { ucl: 'Champions League', rma: 'Real Madrid', f1: 'Formel 1', scb: 'SC Bern', eht: 'Euro Hockey Tour', wm: 'Eishockey-WM' };
function toIcs(events) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fittrack//Sport//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Fittrack Sport', 'X-WR-TIMEZONE:Europe/Zurich', 'X-WR-CALDESC:Champions League\\, Real Madrid\\, Formel 1\\, SC Bern\\, Euro Hockey Tour und Eishockey-WM (Schweiz)',
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H'];
  const stamp = utc(new Date(now).toISOString());
  for (const e of events) {
    const tags = [e.comp, ...(e.also || []).map(x => LABEL[x])].filter((v, i, a) => v && a.indexOf(v) === i);
    L.push('BEGIN:VEVENT', `UID:${e.id}@fittrack`, `DTSTAMP:${stamp}`);
    if (e.allDay) {
      const d = e.start.replace(/-/g, ''), n = new Date(Date.parse(e.start) + DAY).toISOString().slice(0, 10).replace(/-/g, '');
      L.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`);
    } else L.push(`DTSTART:${utc(e.start)}`, `DTEND:${utc(e.end)}`);
    L.push(`SUMMARY:${esc(e.title + (e.tbd ? ' (Zeit offen)' : ''))}`,
      `DESCRIPTION:${esc(tags.join(' · '))}`, `CATEGORIES:${esc(tags.join(','))}`);
    if (e.venue) L.push(`LOCATION:${esc(e.venue)}`);
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc('Morgen: ' + e.title)}`, 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

// ---------- Ablauf ----------
async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  let prev = { events: [], sources: {} };
  try { prev = JSON.parse(await readFile(new URL('events.json', OUT_DIR), 'utf8')); } catch (e) { }
  const sources = { ucl, rma: realMadrid, f1, scb, eht, manual };
  const all = [], status = {};
  for (const [k, fn] of Object.entries(sources)) {
    try {
      const ev = (await fn()).filter(upcoming);
      all.push(...ev); status[k] = { ok: true, count: ev.length, at: new Date(now).toISOString() };
      console.log(`${k}: ${ev.length}`);
    } catch (e) {
      const srcs = k === 'eht' ? ['eht', 'wm'] : k === 'manual' ? ['wm'] : [k];
      const keep = (prev.events || []).filter(x => srcs.includes(x.src) || (x.also || []).some(a => srcs.includes(a))).filter(upcoming);
      all.push(...keep); status[k] = { ok: false, count: keep.length, error: String(e.message || e).slice(0, 200), at: (prev.sources && prev.sources[k] && prev.sources[k].at) || null };
      console.error(`${k}: FEHLER ${e.message} – behalte ${keep.length} bisherige`);
    }
  }
  // Real-Madrid-Spiele in der Champions League nur einmal führen
  const byId = new Map();
  for (const e of all) {
    const ex = byId.get(e.id);
    if (!ex) byId.set(e.id, { ...e, also: e.also || [] });
    else if (ex.src !== e.src && !ex.also.includes(e.src)) ex.also.push(e.src);
  }
  const events = [...byId.values()].sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  const same = JSON.stringify(events) === JSON.stringify(prev.events || []);
  const okSame = Object.entries(status).every(([k, v]) => prev.sources && prev.sources[k] && prev.sources[k].ok === v.ok);
  if (same && okSame) { console.log(`Keine Änderungen (${events.length} Termine)`); return; }
  const json = { updated: new Date(now).toISOString(), sources: status, events };
  await writeFile(new URL('events.json', OUT_DIR), JSON.stringify(json));
  await writeFile(new URL('fittrack-sport.ics', OUT_DIR), toIcs(events));
  console.log(`Gesamt: ${events.length} Termine`);
  if (Object.values(status).every(s => !s.ok)) process.exit(1);
}
main().catch(e => { console.error(e); process.exit(1); });
