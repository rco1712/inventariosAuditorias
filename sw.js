// Service worker: cachea el "app shell" para que la app abra y funcione sin internet.
// Los datos van por src/db.js (IndexedDB + sync a Supabase), no por aquí.
const CACHE = 'auditoriamodulos-v400';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './app.js',
  './bootstrap.js',
  './db.js',
  './supabase.js',
  './auth.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './logo-badge.png',
  './logo-full.png',
  'https://cdn.jsdelivr.net/npm/dexie@3.2.6/dist/dexie.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js',
  'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'
];

self.addEventListener('install', (event) => {
  // Los archivos de la app se guardan todos; las librerías del CDN, una por una y sin que un
  // fallo (p. ej. mala señal) cancele la actualización completa.
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all([
      // cache:'reload' = siempre del servidor (no del caché del navegador), para que una versión nueva
      // nunca se guarde con un app.js viejo.
      cache.addAll(APP_SHELL.filter((u) => !u.startsWith('http')).map((u) => new Request(u, { cache: 'reload' }))),
      ...APP_SHELL.filter((u) => u.startsWith('http')).map((u) => cache.add(u).catch(() => {}))
    ])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Actualización automática (confirmado por el usuario: que nadie tenga que borrar caché):
// - Archivos de la app (mismo sitio): se abre con la copia guardada y por detrás se revisa internet SIN usar la caché del navegador,
//   así la versión más nueva se instala sola en cuanto hay (v391).
// - Librerías de CDN (no cambian): se usan de la copia guardada.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mismoSitio = url.origin === self.location.origin;

  if (mismoSitio) {
    // v391 (Dirección, 26-dic: «tarda demasiado en cargar»): si la app ya está guardada en el celular, se abre con esa copia AL
    // INSTANTE, sin esperar a internet (antes cada archivo esperaba hasta 3 segundos). Por detrás se revisa si hay algo nuevo y se
    // guarda; una versión nueva se instala sola (index.html la busca al abrir) y la app se recarga o sale «Hay una versión nueva».
    const red = fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    });
    const guardada = () => caches.match(req).then((c) => c || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
    event.respondWith(guardada().catch(() => undefined).then((c) => c || red.catch(() => Response.error())));
    event.waitUntil(red.catch(() => {}));
    return;
  }

  // Solo las librerías del CDN se sirven de la copia guardada. Todo lo demás de otros sitios
  // (la base de datos en línea, Supabase) va siempre directo a internet, nunca de caché.
  if (url.hostname !== 'cdn.jsdelivr.net') return;
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});

// Avisos: al tocar una notificación, abre (o trae al frente) la app.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./index.html');
  }));
});
