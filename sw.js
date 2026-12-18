// Permite instalar la app y abrirla sin señal (muestra lo último que viste).
// Si cambias la app, sube el número de versión para que los teléfonos la actualicen.
const VERSION = 'gm-pedidos-v2';
const ARCHIVOS = ['./', './index.html', './pedido.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Primero intenta internet (así ves siempre la versión nueva); sin señal usa la copia guardada.
// Nunca guarda los pedidos: esos viven solo en tu planilla de Google.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const respaldo = u.pathname.endsWith('pedido.html') ? './pedido.html' : './index.html';
  e.respondWith(
    fetch(e.request)
      .then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match(respaldo)))
  );
});
