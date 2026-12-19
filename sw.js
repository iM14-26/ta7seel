// Service worker: lets the browser install the page as an app and open it when the connection is weak.
// The page files are always fetched from the network first (so updates show at once); the copy is only a fallback.
// The cache name is fixed on purpose: every page file is fetched from the network first and the stored copy is replaced
// each time, so nothing has to be renamed after an upload. Older caches with another name (tahseel-v1, -v2, -v3) are deleted on activate.
const CACHE = 'tahseel';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
               'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
self.addEventListener('install', e => {
  // one missing file must not stop the install: add the files one by one
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // data calls (Apps Script) and Google scripts always go to the network
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
