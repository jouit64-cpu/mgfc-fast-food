const CACHE_NAME = 'mgfc-cache-v3';
const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './assets/logo-opt.png',
  './assets/icon-192.png',
  './assets/apple-touch-icon-180.png',
  './assets/hero.jpg',
  './assets/zinger.jpg',
  './assets/shami.jpg',
  './assets/shawarma.jpg',
  './assets/paratha.jpg',
  './assets/platter.jpg',
  './assets/pizza.jpg',
  './assets/nuggets.jpg',
  './assets/sauce.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
