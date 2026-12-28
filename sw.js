/* Alien Disco: keeps the game on the tablet, so it also opens without Wi-Fi. A new version is fetched quietly and shows the next time the game is opened. */
const CACHE = 'alien-disco-1', FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('alien-disco-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith(caches.open(CACHE).then(async c => {
    const kept = await c.match(key), fresh = fetch(r.mode === 'navigate' ? new Request('./', { cache: 'no-cache' }) : r).then(async a => { if (a.ok) await c.put(key, a.clone()); return a; });
    if (!kept) return fresh; e.waitUntil(fresh.catch(() => {})); return kept;
  }));
});
