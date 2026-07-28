const CACHE_NAME = 'fluxairum-v5';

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
  const url = new URL(event.request.url);

  // Ne pas intercepter les requêtes cross-origin (fonts, CDN, Supabase, API Meta…)
  // Le navigateur les gère directement avec ses propres règles CORS
  if (url.origin !== self.location.origin) return;

  // Network-first pour les fonctions Netlify (pas de cache stale)
  if (url.pathname.startsWith('/.netlify/')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Network-first pour les assets locaux (HTML, JS, images…). Le serveur
  // envoie déjà Cache-Control: public, max-age=0, must-revalidate — un
  // cache-first ici l'ignore complètement et rend chaque déploiement
  // invisible pour tout visiteur qui a déjà une version en cache, parfois
  // indéfiniment (JS et HTML d'âges différents mélangés, la cause d'une
  // panne signalée le 2026-07-28 après un déploiement pourtant réussi).
  // Le cache ne sert plus que de repli hors-ligne.
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, resClone));
        return res;
      })
      .catch(() => caches.match(event.request))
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
