// Service worker: la app funciona sin conexión tras la primera visita. El modelo (si lo hay) lo guarda la propia app.
const V = 'musicalear-v37';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'ort/ort.min.js', 'ort/ort-wasm-simd.wasm', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('oido-v') || k.startsWith('musicalear-v')) && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/ia/')) return;
  if (u.pathname.includes('/ort/')) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); return; }
  e.respondWith(fetch(e.request).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); return res; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
