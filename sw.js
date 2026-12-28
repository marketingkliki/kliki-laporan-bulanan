// Service worker: simpan app shell untuk buka laju & offline. Data Google Sheet sentiasa dari network.
// Prefix 'kliki-lap-' supaya tidak memadam cache KLIKI Marketing Dashboard (origin klikidotmy.github.io sama)
const CACHE = 'kliki-lap-shell-v10';
const SHELL = ['./', 'index.html', 'styles.css?v=69', 'js/config.js?v=69', 'js/data.js?v=69', 'js/report.js?v=69', 'js/app.js?v=69', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/logo-white.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kliki-lap-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Google Sheet & font: terus ke network
  // network dulu supaya update GitHub terus nampak, fallback cache bila offline
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; // halaman error jangan disimpan
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
