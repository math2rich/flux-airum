const CACHE_NAME = 'fluxairum-v3';

const urlsToCache = [
  '/',
  '/index.html',
  '/login.html',
  '/dashboard.html',
  '/manifest.json'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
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
  // Network-first pour les appels API / Supabase / Netlify
  if (
    event.request.url.includes('/.netlify/') ||
    event.request.url.includes('supabase') ||
    event.request.url.includes('graph.facebook.com') ||
    event.request.url.includes('emailjs')
  ) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first pour tout le reste
  event.respondWith(
    caches.match(event.request).then(response => response || fetch(event.request))
  );
});

/* ── Notification push (optionnel, pour usage futur) ── */
self.addEventListener('push', event => {
  const data = event.data?.json() || {};
  event.waitUntil(
    self.registration.showNotification(data.title || 'Fluxairum', {
      body:     data.body  || 'Nouveau message',
      icon:     '/icon-192.png',
      badge:    '/icon-192.png',
      tag:      data.tag   || 'fluxairum-msg',
      renotify: true,
      data:     { url: '/dashboard.html' }
    })
  );
});

/* ── Clic sur notification → ouvrir/focus le dashboard ── */
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (client.url.includes('dashboard') && 'focus' in client) return client.focus();
      }
      return clients.openWindow('/dashboard.html');
    })
  );
});
