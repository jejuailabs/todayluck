// Offline support. Code is always fetched fresh when online; pictures and libraries are kept.
const CACHE = 'todayluck-12';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.add('/'))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /^\/(api|i|s)\//.test(u.pathname)) return;
  const keep = res => { if (res.ok && res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r.mode === 'navigate' && u.pathname === '/' ? '/' : r, copy))); } return res; };
  if (/^\/(vendor|daily-play\/assets)\//.test(u.pathname)) e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(keep)));
  else e.respondWith(fetch(r).then(keep).catch(async () => await caches.match(r) || (r.mode === 'navigate' ? await caches.match('/') : null) || Response.error()));
});
