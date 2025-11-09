
// A basic service worker for PWA offline functionality

const CACHE_NAME = 'theraplay-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  // Note: In a real build process, you would cache JS and CSS files here.
  // For this CDN-based setup, we cache the root paths.
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});

self.addEventListener('push', event => {
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: 'icon-192x192.png',
    badge: 'icon-192x192.png'
  };
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});
