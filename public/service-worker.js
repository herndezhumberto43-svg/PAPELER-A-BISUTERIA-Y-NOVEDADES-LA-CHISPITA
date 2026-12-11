// Service worker de La Chispita.
// Cambia VERSION en cada despliegue con cambios de diseño para refrescar la caché.
const VERSION = 'chispita-v2';
const STATIC = `${VERSION}-static`;
const IMAGES = `${VERSION}-img`;
const SHELL = [
  '/', '/index.html', '/styles.css', '/app.js', '/config.js', '/manifest.webmanifest',
  '/icons/logo-256.jpg', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/favicon-32.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function limitarCache(nombre, max) {
  const c = await caches.open(nombre);
  const keys = await c.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) await c.delete(k);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Solo GET del mismo origen. La API (precios, inventario, admin) nunca se guarda en caché.
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  // Páginas: red primero, caché si no hay conexión.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/index.html')));
    return;
  }

  // Fotos de productos: caché primero (son inmutables), máximo 300.
  if (url.pathname.startsWith('/img/')) {
    e.respondWith(caches.open(IMAGES).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) { c.put(req, res.clone()); limitarCache(IMAGES, 300); }
      return res;
    }));
    return;
  }

  // Archivos de la app: responde rápido desde caché y actualiza en segundo plano.
  e.respondWith(caches.open(STATIC).then(async (c) => {
    const hit = await c.match(req);
    const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
