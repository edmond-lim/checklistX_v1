// Bump CACHE_NAME whenever you edit any page — that's what forces phones to pick up changes.
const CACHE_NAME = 'checklists-v20';

const ASSETS = [
  './',
  './index.html',
  // Trading
  './trade_entry_form.html',
  './trade_entry_guide.html',
  './trading-checklist.html',
  './mms-checklist.html',
  './gemspot-checklist.html',
  // Work / Avera Energy
  './task-checklist.html',
  './site-daily-report.html',
  './site-survey.html',
  './msb-roof-markup.html',
  './solar-atap-toolkit.html',
  './avera_solar_calc_suite.html',
  './avera-project-tools.html',
  // Personal
  './month-1-checkin.html',
  // Shared
  './manifest.json',
  './icon192.png',
  './icon512.png',
  // Used by Project Tools' File Renamer (ZIP option); cached so it works offline
  './jszip.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Cache each file on its own: one bad URL no longer fails the whole install.
      Promise.allSettled(ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          // Cache same-origin 200s, plus opaque font responses so type survives offline.
          const cacheable =
            networkResponse &&
            (networkResponse.status === 200 || networkResponse.type === 'opaque');
          if (cacheable) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
