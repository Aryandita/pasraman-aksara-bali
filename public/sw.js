// Service Worker offline-first untuk PWA Pasraman Aksara Bali
const CACHE_NAME = 'pasraman-aksara-bali-v1.2.0';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './app-icon.png',
  './app-icon.svg',
  './favicon.svg',
  './privacy-policy.html',
  './audio/manifest.json'
];

const STATIC_EXT_REGEX = /\.(?:js|css|ttf|woff2?|svg|png|jpe?g|ico|ogg|mp3|json|webmanifest)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Abaikan request lintas-origin (Google Fonts, Firebase Auth, Firestore, OAuth)
  if (url.origin !== self.location.origin) return;

  // Navigasi halaman: network-first dengan fallback cache ./index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Aset statis same-origin: cache-first dengan penyegaran latar belakang (stale-while-revalidate)
  if (STATIC_EXT_REGEX.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
