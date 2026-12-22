/* Keeps the app working offline. The page is fetched fresh when there is a connection, and the saved copy is
   used when offline or slow. No experiment data passes through here: it stays in the app's own storage. */
const CACHE = 'agg-tracker-1.0.0-20261222092208';
const CORE = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('agg-tracker-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const saved = () => caches.open(CACHE).then(c => c.match(req.mode === 'navigate' ? './index.html' : req, {ignoreSearch: true}));
  if (req.mode === 'navigate') {
    const net = fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } return r; });
    const slow = new Promise(ok => setTimeout(ok, 4000, null));
    e.respondWith(Promise.race([net.then(r => r.ok ? r : null).catch(() => null), slow]).then(async r => r || (await saved()) || net));
  } else e.respondWith(saved().then(r => r || fetch(req)));
});
