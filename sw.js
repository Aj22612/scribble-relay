// Squad Arcade service worker: makes the site installable as an app and shows a friendly page when offline.
// Pages and game data always come from the network (games are live). Only the offline page, its assets and app icons are cached.
const CACHE = 'sa-shell-v2';
const SHELL = ['/offline.html', '/arcade/app-192.png', '/arcade/app-512.png', '/arcade/app.svg',
  '/arcade/base.css', '/arcade/grain.svg', '/arcade/offline.webp', '/arcade/BarlowCondensed_700Bold.woff2',
  '/arcade/Nunito_400Regular.woff2', '/arcade/Nunito_700Bold.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('sa-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // Free hosting can take a while to wake up, so only fall back when the network actually fails.
    // Revalidate navigations on the alternate host to bypass cached 301s from before it reopened.
    const options = location.hostname === 'scribble-relay.onrender.com' ? { cache: 'reload' } : {};
    e.respondWith(fetch(r, options).catch(() => caches.match('/offline.html')));
    return;
  }
  if (new URL(r.url).pathname === '/arcade/base.css') {
    e.respondWith(fetch(r).catch(() => caches.match(r)));
    return;
  }
  if (SHELL.includes(new URL(r.url).pathname)) e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
