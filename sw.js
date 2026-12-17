// Squad Arcade service worker: makes the site installable as an app and shows a friendly page when offline.
// Pages and game data always come from the network (games are live). Only icons and the offline page are cached.
const CACHE = 'sa-shell-v1';
const SHELL = ['/offline.html', '/icon-192.png', '/icon-512.png', '/favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // Free hosting can take a while to wake up, so only fall back when the network actually fails.
    e.respondWith(fetch(r).catch(() => caches.match('/offline.html')));
    return;
  }
  if (SHELL.includes(new URL(r.url).pathname)) e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
