/**
 * GaviTasks - Service Worker with Web Push Notifications & Offline Caching
 * Version: 2.6.0
 */

const CACHE_NAME = 'gavi-tasks-shell-v2.6.0';

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/assets/favicon-192.png',
  '/assets/favicon-512.png',
  '/assets/favicon-32.png',
  '/assets/favicon.ico',
  '/assets/gavi_official_logo.jpg',
];

// 1. Install Event - Precache App Shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      console.log('[ServiceWorker] Precaching core application shell...');
      try {
        await cache.addAll(PRECACHE_ASSETS);
      } catch (err) {
        console.warn('[ServiceWorker] Some precache assets failed, continuing best-effort:', err);
      }
      return self.skipWaiting();
    })
  );
});

// 2. Activate Event - Clean up obsolete cache versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
        );
      })
      .then(() => self.clients.claim())
  );
});

// 3. Web Push Notification Event
self.addEventListener('push', (event) => {
  console.log('[ServiceWorker] Push event received.');
  let data = {
    title: 'GaviTasks Notification',
    body: 'You have a new update in GaviTasks.',
    url: '/#todos',
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/assets/favicon-192.png',
    badge: data.badge || '/assets/favicon-32.png',
    data: {
      url: data.url || '/#todos',
      taskId: data.taskId,
    },
    actions: [{ action: 'open', title: 'Open Task' }],
    vibrate: [100, 50, 100],
    requireInteraction: false,
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// 4. Notification Click Event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    event.notification.data && event.notification.data.url
      ? event.notification.data.url
      : '/#todos';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// 5. Fetch Event - Strategy: Stale-While-Revalidate for Assets, Network-First for Navigation
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Skip cross-origin or non-GET requests
  if (request.method !== 'GET') return;
  if (!url.origin.includes(self.location.origin)) return;

  // Let API requests go directly to network
  if (url.pathname.startsWith('/api/')) return;

  // HTML Navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const fallback = await caches.match('/index.html');
          return (
            fallback ||
            new Response('<h1>Offline</h1>', { headers: { 'Content-Type': 'text/html' } })
          );
        })
    );
    return;
  }

  // Static Assets (JS, CSS, Images, Fonts) - Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
