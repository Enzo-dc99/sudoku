/* Service worker : le jeu fonctionne entièrement hors ligne. */
const VERSION = 'sudoku-v7';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/sudoku.js',
  './js/app.js',
  './js/code.js',
  './js/code-app.js',
  './js/front.js',
  './js/front-sound.js',
  './js/front-app.js',
  './js/forbidden.js',
  './js/forbidden-app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

// Jusqu'à la v4, la page pouvait être plus récente que le style et le code en cache.
const MIXED = /^sudoku-v[1-4]$/;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      // 'reload' : ignore le cache du navigateur, qui peut garder d'anciens fichiers 10 minutes
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(k => k !== VERSION);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
    // ces versions ne savent pas se recharger seules : on le fait pour elles
    if (old.some(k => MIXED.test(k))) {
      const pages = await self.clients.matchAll({ type: 'window' });
      pages.forEach(page => page.navigate(page.url).catch(() => {}));
    }
  })());
});

/* Tout vient du même cache, page comprise : les fichiers sont toujours de la même version.
   Une mise à jour installe un nouveau cache complet, puis app.js recharge la page. */
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(VERSION)
      .then(cache => cache.match(req.mode === 'navigate' ? './index.html' : req))
      .then(hit => hit || fetch(req))
  );
});
