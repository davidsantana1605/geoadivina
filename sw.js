/* Service worker: la app (HTML/CSS/JS) funciona sin conexión; las imágenes y mapas siempre van a la red. */
const CACHE = 'geoadivina-v3';
const SHELL = [
  './', 'index.html', 'jugar.html', 'ayuda.html', 'acerca.html', '404.html',
  'css/base.css', 'css/game.css', 'assets/icon.svg', 'manifest.webmanifest',
  'js/site.js', 'js/app.js',
  'js/lib/dom.js', 'js/lib/geo.js', 'js/lib/net.js', 'js/lib/settings.js', 'js/lib/storage.js',
  'js/data/cities.js', 'js/data/regions.js',
  'js/providers/index.js', 'js/providers/google.js', 'js/providers/googleEmbed.js', 'js/providers/mapillary.js', 'js/providers/commons.js',
  'js/game/engine.js', 'js/game/state.js', 'js/game/screens.js', 'js/game/minimap.js', 'js/game/results.js', 'js/game/challenge.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// Red primero para el contenido propio (así los despliegues nuevos llegan enseguida); caché si no hay red.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('404.html'))),
  );
});
