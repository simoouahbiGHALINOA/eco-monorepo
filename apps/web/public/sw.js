const CACHE_NAME = 'eco-app-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
];

// Install event - cache initial assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(() => {
        // Silently fail if network is not available
        return Promise.resolve();
      });
    })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Only handle plain http/https same-origin GET requests in the service worker.
  // This avoids trying to fetch/cache cross-origin resources (fonts, analytics,
  // chrome-extension schemes, etc.) which can trigger CSP/connect errors or
  // unsupported-scheme exceptions when calling cache.put.
  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    // If URL parsing fails, don't intercept - allow the browser to handle it.
    return;
  }

  // Only intercept http(s) requests that are same-origin. Let everything else
  // (fonts.googleapis.com, fonts.gstatic.com, chrome-extension://, third-party)
  // proceed with the default browser handling to avoid CSP violations in the SW.
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.origin !== self.location.origin) {
    return; // don't call respondWith - let the browser perform the request
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then((response) => {
          // If response isn't OK or isn't same-origin/basic, just return it
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Cache same-origin successful responses, but guard cache.put with
          // a catch to prevent unhandled promise rejections (e.g., unsupported
          // schemes coming from extensions).
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache).catch(() => {
              // ignore caching failures
            });
          });

          return response;
        })
        .catch(() => {
          return caches.match(request).then((cachedResponse2) => {
            if (cachedResponse2) return cachedResponse2;
            return new Response('Offline - Please check your connection', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({ 'Content-Type': 'text/plain' }),
            });
          });
        });
    })
  );
});

// Handle background sync for offline support (future enhancement)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-data') {
    event.waitUntil(syncData());
  }
});

function syncData() {
  return Promise.resolve();
}
