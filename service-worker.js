const CACHE_VERSION = 'ae20-studio-v102';
const FONT_CACHE = 'ae20-fonts-v1';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './ae20-scenes-data.js',
  './ae20-samples-data.js',
  './ae20-default-backup.json',
  './js/state.js',
  './js/midi-sysex.js',
  './js/stage-setlist.js',
  './js/library-editor.js',
  './js/audio-engine.js',
  './js/svd-patcher.js',
  './js/ai-copilot.js',
  './js/main.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

// Install: precache core app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// Activate: remove old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_VERSION && k !== FONT_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch: cache-first for fonts and app shell, with offline navigation fallback
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Strict Network-Only (no SW cache, no HTTP disk cache) for all /api/* serverless endpoints
  if (/\/api(\/|$)/.test(url.pathname)) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  if (request.method !== 'GET') return;

  // Google Fonts stylesheet & font files: Cache-First, then Network & Cache
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request)
            .then((response) => {
              if (response && (response.ok || response.type === 'opaque')) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => new Response('', { status: 200 }));
        })
      )
    );
    return;
  }

  // Same-origin assets: Cache-First with background update (Stale-While-Revalidate)
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_VERSION).then((cache) =>
        cache.match(request).then((cached) => {
          const networkPromise = fetch(request)
            .then((response) => {
              if (response && response.ok) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => null);

          if (cached) {
            return cached;
          }

          return networkPromise.then((res) => {
            if (res) return res;
            // Offline navigation fallback
            if (request.mode === 'navigate') {
              return cache.match('./index.html');
            }
            return new Response('Offline', { status: 503, statusText: 'Offline' });
          });
        })
      )
    );
  }
});
