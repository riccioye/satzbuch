/* Fittrack Service Worker – speichert die App und alle Übungsfotos für den Offline-Betrieb. */
const CACHE = 'fittrack-v42';
const FILES = ['./','index.html','app.css','app.js','data.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','fonts/barlow-condensed-latin-600-normal.woff2','fonts/barlow-condensed-latin-700-normal.woff2','img/Ab_Crunch_Machine_0.jpg','img/Ab_Crunch_Machine_1.jpg','img/Arnold_Dumbbell_Press_0.jpg','img/Arnold_Dumbbell_Press_1.jpg','img/Band_Assisted_Pull-Up_0.jpg','img/Band_Assisted_Pull-Up_1.jpg','img/Barbell_Bench_Press_-_Medium_Grip_0.jpg','img/Barbell_Bench_Press_-_Medium_Grip_1.jpg','img/Barbell_Curl_0.jpg','img/Barbell_Curl_1.jpg','img/Barbell_Deadlift_0.jpg','img/Barbell_Deadlift_1.jpg','img/Barbell_Hip_Thrust_0.jpg','img/Barbell_Hip_Thrust_1.jpg','img/Barbell_Incline_Bench_Press_-_Medium_Grip_0.jpg','img/Barbell_Incline_Bench_Press_-_Medium_Grip_1.jpg','img/Barbell_Squat_0.jpg','img/Barbell_Squat_1.jpg','img/Bent_Over_Barbell_Row_0.jpg','img/Bent_Over_Barbell_Row_1.jpg','img/Butterfly_0.jpg','img/Butterfly_1.jpg','img/Cable_Crossover_0.jpg','img/Cable_Crossover_1.jpg','img/Cable_Crunch_0.jpg','img/Cable_Crunch_1.jpg','img/Cable_Rear_Delt_Fly_0.jpg','img/Cable_Rear_Delt_Fly_1.jpg','img/Cable_Rope_Overhead_Triceps_Extension_0.jpg','img/Cable_Rope_Overhead_Triceps_Extension_1.jpg','img/Cable_Seated_Lateral_Raise_0.jpg','img/Cable_Seated_Lateral_Raise_1.jpg','img/Calf_Press_On_The_Leg_Press_Machine_0.jpg','img/Calf_Press_On_The_Leg_Press_Machine_1.jpg','img/Close-Grip_Barbell_Bench_Press_0.jpg','img/Close-Grip_Barbell_Bench_Press_1.jpg','img/Concentration_Curls_0.jpg','img/Concentration_Curls_1.jpg','img/Crunches_0.jpg','img/Crunches_1.jpg','img/Dip_Machine_0.jpg','img/Dip_Machine_1.jpg','img/Dips_-_Chest_Version_0.jpg','img/Dips_-_Chest_Version_1.jpg','img/Dumbbell_Bench_Press_0.jpg','img/Dumbbell_Bench_Press_1.jpg','img/Dumbbell_Bicep_Curl_0.jpg','img/Dumbbell_Bicep_Curl_1.jpg','img/Dumbbell_Flyes_0.jpg','img/Dumbbell_Flyes_1.jpg','img/Dumbbell_Lunges_0.jpg','img/Dumbbell_Lunges_1.jpg','img/Dumbbell_One-Arm_Triceps_Extension_0.jpg','img/Dumbbell_One-Arm_Triceps_Extension_1.jpg','img/Dumbbell_Shoulder_Press_0.jpg','img/Dumbbell_Shoulder_Press_1.jpg','img/Dumbbell_Shrug_0.jpg','img/Dumbbell_Shrug_1.jpg','img/EZ-Bar_Skullcrusher_0.jpg','img/EZ-Bar_Skullcrusher_1.jpg','img/Face_Pull_0.jpg','img/Face_Pull_1.jpg','img/Front_Dumbbell_Raise_0.jpg','img/Front_Dumbbell_Raise_1.jpg','img/Goblet_Squat_0.jpg','img/Goblet_Squat_1.jpg','img/Hack_Squat_0.jpg','img/Hack_Squat_1.jpg','img/Hammer_Curls_0.jpg','img/Hammer_Curls_1.jpg','img/Hanging_Leg_Raise_0.jpg','img/Hanging_Leg_Raise_1.jpg','img/Hyperextensions_Back_Extensions_0.jpg','img/Hyperextensions_Back_Extensions_1.jpg','img/Incline_Dumbbell_Press_0.jpg','img/Incline_Dumbbell_Press_1.jpg','img/Leg_Extensions_0.jpg','img/Leg_Extensions_1.jpg','img/Leg_Press_0.jpg','img/Leg_Press_1.jpg','img/Leverage_Chest_Press_0.jpg','img/Leverage_Chest_Press_1.jpg','img/Leverage_Iso_Row_0.jpg','img/Leverage_Iso_Row_1.jpg','img/Leverage_Shoulder_Press_0.jpg','img/Leverage_Shoulder_Press_1.jpg','img/Low_Cable_Crossover_0.jpg','img/Low_Cable_Crossover_1.jpg','img/Lying_Leg_Curls_0.jpg','img/Lying_Leg_Curls_1.jpg','img/Machine_Bicep_Curl_0.jpg','img/Machine_Bicep_Curl_1.jpg','img/One-Arm_Dumbbell_Row_0.jpg','img/One-Arm_Dumbbell_Row_1.jpg','img/One-Legged_Cable_Kickback_0.jpg','img/One-Legged_Cable_Kickback_1.jpg','img/One_Arm_Lat_Pulldown_0.jpg','img/One_Arm_Lat_Pulldown_1.jpg','img/Plank_0.jpg','img/Plank_1.jpg','img/Preacher_Curl_0.jpg','img/Preacher_Curl_1.jpg','img/Pullups_0.jpg','img/Pullups_1.jpg','img/Pushups_0.jpg','img/Pushups_1.jpg','img/Reverse_Machine_Flyes_0.jpg','img/Reverse_Machine_Flyes_1.jpg','img/Romanian_Deadlift_0.jpg','img/Romanian_Deadlift_1.jpg','img/Seated_Bent-Over_Rear_Delt_Raise_0.jpg','img/Seated_Bent-Over_Rear_Delt_Raise_1.jpg','img/Seated_Cable_Rows_0.jpg','img/Seated_Cable_Rows_1.jpg','img/Seated_Calf_Raise_0.jpg','img/Seated_Calf_Raise_1.jpg','img/Seated_Leg_Curl_0.jpg','img/Seated_Leg_Curl_1.jpg','img/Seated_One-arm_Cable_Pulley_Rows_0.jpg','img/Seated_One-arm_Cable_Pulley_Rows_1.jpg','img/Side_Lateral_Raise_0.jpg','img/Side_Lateral_Raise_1.jpg','img/Smith_Machine_Bench_Press_0.jpg','img/Smith_Machine_Bench_Press_1.jpg','img/Smith_Machine_Squat_0.jpg','img/Smith_Machine_Squat_1.jpg','img/Split_Squat_with_Dumbbells_0.jpg','img/Split_Squat_with_Dumbbells_1.jpg','img/Standing_Biceps_Cable_Curl_0.jpg','img/Standing_Biceps_Cable_Curl_1.jpg','img/Standing_Calf_Raises_0.jpg','img/Standing_Calf_Raises_1.jpg','img/Standing_Low-Pulley_Deltoid_Raise_0.jpg','img/Standing_Low-Pulley_Deltoid_Raise_1.jpg','img/Standing_Military_Press_0.jpg','img/Standing_Military_Press_1.jpg','img/Standing_One-Arm_Cable_Curl_0.jpg','img/Standing_One-Arm_Cable_Curl_1.jpg','img/Stiff-Legged_Dumbbell_Deadlift_0.jpg','img/Stiff-Legged_Dumbbell_Deadlift_1.jpg','img/Straight-Arm_Pulldown_0.jpg','img/Straight-Arm_Pulldown_1.jpg','img/T-Bar_Row_with_Handle_0.jpg','img/T-Bar_Row_with_Handle_1.jpg','img/Thigh_Abductor_0.jpg','img/Thigh_Abductor_1.jpg','img/Thigh_Adductor_0.jpg','img/Thigh_Adductor_1.jpg','img/Triceps_Pushdown_-_Rope_Attachment_0.jpg','img/Triceps_Pushdown_-_Rope_Attachment_1.jpg','img/Triceps_Pushdown_0.jpg','img/Triceps_Pushdown_1.jpg','img/Underhand_Cable_Pulldowns_0.jpg','img/Underhand_Cable_Pulldowns_1.jpg','img/Upright_Cable_Row_0.jpg','img/Upright_Cable_Row_1.jpg','img/V-Bar_Pulldown_0.jpg','img/V-Bar_Pulldown_1.jpg','img/Wide-Grip_Lat_Pulldown_0.jpg','img/Wide-Grip_Lat_Pulldown_1.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// App-Dateien: zuerst Netz (max. 3 s), damit Updates sofort ankommen; ohne Empfang aus dem Speicher.
// Fotos und Icons: zuerst Speicher.
const SHELL = /\/(index\.html|app\.js|app\.css|data\.js|manifest\.webmanifest|sport\/events\.json|sport\/extra\.json)?$/;
// Ein Speicherschlüssel pro Datei (ohne ?v=…), damit neue Versionen alte überschreiben.
const keyOf = req => req.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : (u => u.origin + u.pathname)(new URL(req.url));
const put = (req, res) => caches.open(CACHE).then(c => c.put(keyOf(req), res));
function fromCache(req) {
  return caches.open(CACHE).then(c => c.match(keyOf(req)));
}
function networkFirst(req) {
  const net = fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
    if (res.ok) put(req, res.clone());
    return res;
  });
  const timeout = new Promise(r => setTimeout(r, 3000)).then(() => fromCache(req));
  return Promise.race([net.catch(() => fromCache(req)), timeout]).then(r => r || net).catch(() => fromCache(req).then(r => r || Response.error()));
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate' || SHELL.test(url.pathname)) { e.respondWith(networkFirst(req)); return; }
  e.respondWith(fromCache(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok) put(req, res.clone());
    return res;
  }).catch(() => Response.error())));
});
// Mitteilungen in der Übersicht der App ablegen (gleiche Datenbank wie die App) und Zähler am Symbol setzen
function db() { return new Promise((res, rej) => { const q = indexedDB.open('satzbuch', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function inboxUpdate(fn) {
  try {
    const d = await db();
    const list = await new Promise(r => { const g = d.transaction('kv').objectStore('kv').get('inbox'); g.onsuccess = () => r(g.result || []); g.onerror = () => r([]); });
    const out = fn(list).slice(0, 100);
    await new Promise(r => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(out, 'inbox'); t.oncomplete = r; t.onerror = r; });
    const n = out.filter(x => !x.read).length;
    if (self.navigator && self.navigator.setAppBadge) { try { n ? await self.navigator.setAppBadge(n) : await self.navigator.clearAppBadge(); } catch (e) { } }
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ type: 'inbox' });
  } catch (e) { }
}
// Push vom Fittrack-Server: Mitteilung anzeigen und in die Übersicht legen
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { b: e.data ? e.data.text() : '' }; }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.t || 'Fittrack', { body: d.b || '', tag: d.g || undefined, icon: 'icons/icon-192.png', data: { url: d.u || './?modus=life', id } }),
    inboxUpdate(list => [{ id, t: d.t || 'Fittrack', b: d.b || '', at: Date.now(), read: false }, ...list])
  ]));
});
// Tipp auf eine Mitteilung: Fittrack öffnen (Bereich Life)
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const nid = e.notification.data && e.notification.data.id;
  if (nid) e.waitUntil(inboxUpdate(list => list.map(x => x.id === nid ? { ...x, read: true } : x)));
  const url = new URL((e.notification.data && e.notification.data.url) || './?modus=life', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) { c.postMessage({ type: 'open', url }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
