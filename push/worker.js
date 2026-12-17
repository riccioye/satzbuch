/* Fittrack Push – Cloudflare Worker
   Speichert pro Gerät die Push-Adresse und die geplanten Erinnerungen (KV),
   prüft jede Minute (Cron), was fällig ist, und schickt es als Web-Push (VAPID, aes128gcm).
   Geheimnis: VAPID_PRIVATE (JWK als JSON). Variablen: VAPID_PUBLIC, VAPID_SUB, ORIGINS. KV: PUSH. */

const enc = new TextEncoder();
export const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(s + '='.repeat((4 - s.length % 4) % 4)); return Uint8Array.from(bin, c => c.charCodeAt(0)); };
const concat = (...a) => { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { out.set(x, o); o += x.length; } return out; };
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}

// RFC 8291: Nachricht für genau ein Abo verschlüsseln
export async function encrypt(payload, p256dh, auth) {
  const ua = unb64u(p256dh), secret = unb64u(auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(secret, shared, concat(enc.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, concat(enc.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

// VAPID-Kopfzeile (RFC 8292), pro Push-Dienst zwischengespeichert (spart Rechenzeit)
const VC = new Map();
export async function vapid(endpoint, env) {
  const aud = new URL(endpoint).origin, now = Math.floor(Date.now() / 1000);
  const c = VC.get(aud); if (c && c.exp - now > 3600) return c.h;
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: now + 12 * 3600, sub: env.VAPID_SUB })));
  const key = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_PRIVATE), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + body));
  const h = `vapid t=${head}.${body}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
  VC.set(aud, { h, exp: now + 12 * 3600 });
  return h;
}

export async function sendPush(sub, msg, env) {
  const body = await encrypt(JSON.stringify(msg), sub.keys.p256dh, sub.keys.auth);
  return fetch(sub.endpoint, {
    method: 'POST', body,
    headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high', Authorization: await vapid(sub.endpoint, env) }
  });
}

const ID = /^[a-f0-9]{32}$/;
const DAYRE = /^\d{4}-\d\d-\d\d$/;
const SPORTS = ['ucl', 'rma', 'f1', 'scb', 'eht', 'wm'];
const cleanSport = x => x && Array.isArray(x.comps) ? { comps: x.comps.filter(c => SPORTS.includes(c)), lead: [5, 10, 15, 30, 60, 120].includes(+x.lead) ? +x.lead : 30 } : null;
const okSub = s => s && typeof s.endpoint === 'string' && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000 && s.keys && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string';
const clean = items => (Array.isArray(items) ? items : []).filter(x => x && Number.isFinite(x.at)).slice(0, 1500)
  .map(x => ({ at: Math.floor(x.at / 60000) * 60000, t: String(x.t || '').slice(0, 120), b: String(x.b || '').slice(0, 240), g: String(x.g || '').slice(0, 120), ...(typeof x.u === 'string' && /^\.\/\?[a-z=&]+$/.test(x.u) ? { u: x.u } : {}) }));

async function index(env) { return (await env.PUSH.get('index', 'json')) || []; }

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    const allowed = (env.ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = { 'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0] || '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (url.pathname === '/key') return json({ key: env.VAPID_PUBLIC });
    if (req.method !== 'POST') return json({ error: 'not found' }, 404);
    if (origin && !allowed.includes(origin)) return json({ error: 'origin' }, 403);
    const big = url.pathname === '/backup';
    if (+(req.headers.get('Content-Length') || 0) > (big ? 24e6 : 400000)) return json({ error: 'too large' }, 413);
    let d; try { d = await req.json(); } catch (e) { return json({ error: 'json' }, 400); }
    if (url.pathname === '/diag') { // technische Rückmeldung der App (ohne persönliche Daten)
      const list = (await env.PUSH.get('diag', 'json')) || [];
      list.push({ at: Date.now(), ua: (req.headers.get('User-Agent') || '').slice(0, 200), d: JSON.stringify(d).slice(0, 600) });
      await env.PUSH.put('diag', JSON.stringify(list.slice(-30)));
      return json({ ok: true });
    }
    // Verschlüsselte Sicherungen: pro Tag eine, nach 7 Tagen automatisch gelöscht. Der Server kann sie nicht lesen.
    if (url.pathname === '/backup' || url.pathname === '/backups' || url.pathname === '/restore') {
      if (!d || !ID.test(d.bid || '')) return json({ error: 'bid' }, 400);
      const pre = 'b:' + d.bid + ':';
      if (url.pathname === '/backup') {
        if (!DAYRE.test(d.day || '') || typeof d.data !== 'string' || typeof d.iv !== 'string' || d.data.length > 23e6) return json({ error: 'data' }, 400);
        await env.PUSH.put(pre + d.day, JSON.stringify({ data: d.data, iv: d.iv, z: !!d.z, v: d.v || 1 }), { expirationTtl: 7 * 86400 + 6 * 3600, metadata: { at: Date.now(), size: d.data.length } });
        return json({ ok: true });
      }
      if (url.pathname === '/backups') {
        const l = await env.PUSH.list({ prefix: pre });
        return json({ list: l.keys.map(k => ({ day: k.name.slice(pre.length), at: k.metadata && k.metadata.at, size: k.metadata && k.metadata.size })).sort((a, b) => b.day.localeCompare(a.day)) });
      }
      if (!DAYRE.test(d.day || '')) return json({ error: 'day' }, 400);
      const v = await env.PUSH.get(pre + d.day, 'json');
      return v ? json(v) : json({ error: 'not found' }, 404);
    }
    if (!d || !ID.test(d.id || '')) return json({ error: 'id' }, 400);
    const key = 'd:' + d.id;
    if (url.pathname === '/sync') {
      if (!okSub(d.sub)) return json({ error: 'sub' }, 400);
      const items = clean(d.items);
      const idx = await index(env);
      if (!idx.includes(d.id)) { if (idx.length >= 20) return json({ error: 'full' }, 429); idx.push(d.id); await env.PUSH.put('index', JSON.stringify(idx)); }
      await env.PUSH.put(key, JSON.stringify({ sub: d.sub, items, sport: cleanSport(d.sport), at: Date.now() }));
      return json({ ok: true, n: items.length });
    }
    if (url.pathname === '/test') {
      const rec = await env.PUSH.get(key, 'json'); if (!rec) return json({ error: 'unknown' }, 404);
      const r = await sendPush(rec.sub, { t: 'Fittrack', b: 'Push funktioniert. So sehen deine Erinnerungen aus.', g: 'test' }, env);
      return json({ ok: r.ok, status: r.status, reason: r.ok ? undefined : (await r.text()).slice(0, 200) }, r.ok ? 200 : 502);
    }
    if (url.pathname === '/off') {
      await env.PUSH.delete(key);
      const idx = (await index(env)).filter(x => x !== d.id); await env.PUSH.put('index', JSON.stringify(idx));
      return json({ ok: true });
    }
    return json({ error: 'not found' }, 404);
  },
  // Jede Minute: fällige Erinnerungen dieser Minute senden
  async scheduled(ev, env, ctx) { ctx.waitUntil(tick(env, ev.scheduledTime)); }
};

// Spielbeginn: Zürcher Zeit für die Mitteilung
const zh = t => new Date(t).toLocaleTimeString('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' });
async function sportEvents(env) {
  try {
    const r = await fetch(env.EVENTS_URL || 'https://riccioye.github.io/satzbuch/sport/events.json', { cf: { cacheTtl: 900, cacheEverything: true } });
    if (!r.ok) return [];
    const j = await r.json(); return Array.isArray(j.events) ? j.events : [];
  } catch (e) { return []; }
}
// Mehrere fällige Mitteilungen derselben Minute zu einer zusammenfassen (Rechenzeit-Grenze, weniger Lärm)
export function bundle(due) {
  if (due.length <= 2) return due;
  const sp = due.filter(x => x.g && x.g.startsWith('sp-')), other = due.filter(x => !(x.g && x.g.startsWith('sp-')));
  const out = [...other];
  if (sp.length === 1) out.push(sp[0]);
  else if (sp.length > 1) {
    const when = (sp[0].b.split(' · ').slice(0, 2).join(' · '));
    out.push({ t: `${sp.length} Spiele · ${when}`, b: sp.map(x => x.t).join(' · ').slice(0, 230), g: 'sp-bundle-' + sp[0].g, u: './?modus=sport' });
  }
  if (out.length > 3) return [{ t: `${out.length} Erinnerungen`, b: out.map(x => x.t).join(' · ').slice(0, 230), g: 'bundle-' + (out[0].g || ''), u: out[0].u }];
  return out;
}
export function sportDue(events, pref, minute) {
  if (!pref || !pref.comps || !pref.comps.length) return [];
  return events.filter(e => !e.allDay && !e.tbd && [e.src, ...(e.also || [])].some(c => pref.comps.includes(c)) && Math.floor((Date.parse(e.start) - pref.lead * 60000) / 60000) * 60000 === minute)
    .map(e => ({ t: e.title, b: `${pref.lead >= 60 ? 'In ' + pref.lead / 60 + ' Std.' : 'In ' + pref.lead + ' Min.'} · ${zh(e.start)} Uhr · ${e.comp}`, g: 'sp-' + e.id, u: './?modus=sport' }));
}
export async function tick(env, t) {
  const minute = Math.floor(t / 60000) * 60000;
  const idx = await index(env); let gone = false, events = null; const log = [];
  for (const id of idx) {
    const rec = await env.PUSH.get('d:' + id, 'json'); if (!rec) continue;
    let due = rec.items.filter(x => x.at === minute);
    if (rec.sport && rec.sport.comps && rec.sport.comps.length) { if (!events) events = await sportEvents(env); due = due.concat(sportDue(events, rec.sport, minute)); }
    due = bundle(due);
    for (const it of due) {
      try {
        const r = await sendPush(rec.sub, it, env);
        log.push({ at: minute, d: id.slice(0, 6), g: String(it.g || '').slice(0, 40), s: r.status });
        if (r.status === 404 || r.status === 410) { await env.PUSH.delete('d:' + id); gone = true; break; }
      } catch (e) { }
    }
  }
  if (log.length) { const old = (await env.PUSH.get('log', 'json')) || []; await env.PUSH.put('log', JSON.stringify(old.concat(log).slice(-40))); }
  if (gone) { const keep = []; for (const id of idx) if (await env.PUSH.get('d:' + id)) keep.push(id); await env.PUSH.put('index', JSON.stringify(keep)); }
}
