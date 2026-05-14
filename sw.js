// GrowMaster – Service Worker
// Caches tout l'app pour fonctionner 100% offline

const CACHE_NAME = 'growmaster-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './src/styles.css',
  './src/app.js',
  './src/data/strains.js',
  './src/data/deficiencies.js',
  './src/data/nutrients.js',
  './src/views/dashboard.js',
  './src/views/plants.js',
  './src/views/scanner.js',
  './src/views/calendar.js',
  './src/views/parameters.js',
  './src/views/nutrients.js',
  './src/views/library.js',
  './src/views/settings.js',
];

// Installation : mise en cache de tous les assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activation : supprime les anciens caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch : cache-first pour les assets locaux, network-first pour l'API Anthropic
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // API Anthropic → toujours réseau (jamais en cache)
  if (url.hostname === 'api.anthropic.com') {
    e.respondWith(fetch(e.request));
    return;
  }

  // Tout le reste → cache first, puis réseau
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(response => {
        if (!response || response.status !== 200) return response;
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
        return response;
      }).catch(() => {
        // Offline fallback pour les pages HTML
        if (e.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});

// Message pour forcer la mise à jour
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});
