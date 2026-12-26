// Rasheed Arabic service worker: fresh HTML when online; cache fallback for offline.
// Keep the existing cache namespace so previously visited resources remain available offline.
const CACHE = 'rasheed-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './assets/app/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rasheed-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // never touch Supabase or other APIs
  e.respondWith(
    fetch(req, (req.mode === 'navigate' || req.destination === 'document' || url.pathname.endsWith('.html')) ? { cache: 'no-store' } : {}).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
