const CACHE_NAME = 'ribera-hub-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/corretor.html',
  '/seguros.html',
  '/admin.html',
  '/style.css',
  '/app.js',
  '/manifest.json',
  '/RIBERA.png',
  '/icon-192.png',
  '/icon-512.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});