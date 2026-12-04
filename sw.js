---
layout: null
---
const release = '{{ site.time | date: "%s" }}';
const cachePrefix = 'deygo-josy-cache-';
const cacheName = cachePrefix + release;
const offlineAssets = ['/', '/index.html', '/style.css', '/images/favicon.webp'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await Promise.all(offlineAssets.map(async path => {
      const response = await fetch(path + '?build=' + release, {cache: 'reload'});
      if (!response.ok) throw new Error('Precache failed: ' + path);
      await cache.put(path, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range')) return;
  const navigation = request.mode === 'navigate';
  if (!navigation && !['style', 'script', 'image', 'manifest'].includes(request.destination)) return;
  // Keep the address in the browser stable while separating CDN entries by publication.
  if (!url.search) url.searchParams.set('build', release);
  event.respondWith(fetch(url, {cache: 'no-cache', credentials: request.credentials}).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(request)) || (navigation && await cache.match('/')) || Response.error();
  }));
});
