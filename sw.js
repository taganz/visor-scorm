// Service worker: sirve los archivos del paquete SCORM guardados en la Cache API
const CACHE = 'visor-scorm';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const base = new URL('pkg/', self.registration.scope).pathname;
  if (u.origin !== location.origin || !u.pathname.startsWith(base)) return;
  e.respondWith(serve(u));
});

function canonical(u) {
  return u.origin + u.pathname.split('/').map(s => {
    try { return encodeURIComponent(decodeURIComponent(s)); } catch { return s; }
  }).join('/');
}

async function serve(u) {
  const cache = await caches.open(CACHE);
  const key = canonical(u);
  let r = await cache.match(key);
  if (!r && key.endsWith('/')) r = await cache.match(key + 'index.html');
  if (!r) {
    // Muchos paquetes hechos en Windows no respetan mayúsculas/minúsculas
    const low = key.toLowerCase();
    const k = (await cache.keys()).find(k => k.url.toLowerCase() === low);
    if (k) r = await cache.match(k);
  }
  return r || new Response('Archivo no encontrado en el paquete: ' + decodeURIComponent(u.pathname),
    { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
