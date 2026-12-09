const CACHE_NAME = 'ori-infra-pwa-v4';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/styles.css',
  '/data/roster_snapshot.js',
  '/data/mpp_snapshot.js',
  '/app_part1.js',
  '/app_part2.js',
  '/manifest.json',
  '/icons/ori-logo-192.png',
  '/icons/ori-logo-512.png'
];

const CDN_HOSTS = [
  'cdn.tailwindcss.com',
  'unpkg.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        PRECACHE_URLS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  let url;
  try {
    url = new URL(event.request.url);
  } catch (_) {
    return;
  }

  // Never intercept or cache Google Sheets / live sync endpoints
  if (
    url.hostname.includes('google.com') ||
    url.hostname.includes('googleusercontent.com')
  ) {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;

  // Navigation requests or same-origin HTML/CSS/JS (excluding /sw.js): Network-first with offline cache fallback
  if (
    event.request.mode === 'navigate' ||
    (isSameOrigin && (url.pathname === '/' || url.pathname.endsWith('.html') || url.pathname.endsWith('.css') || (url.pathname.endsWith('.js') && url.pathname !== '/sw.js')))
  ) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then(
            (cached) => cached || caches.match('/') || caches.match('/index.html')
          )
        )
    );
    return;
  }

  // Same-origin icons & manifest: Cache-first with background revalidation
  if (
    isSameOrigin &&
    (url.pathname.startsWith('/icons/') || url.pathname === '/manifest.json')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networkPromise = fetch(event.request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkPromise;
      })
    );
    return;
  }

  // CDN scripts/fonts: Network-first with cache fallback on failure
  if (CDN_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith('.' + host))) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && (response.status === 200 || response.type === 'opaque')) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => null);
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
  }
});