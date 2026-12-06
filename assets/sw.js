/* JLA Negócios — iShop: cache do service worker.
   Estrategia: navegacao sempre pela rede (a loja nunca fica desatualizada);
   imagens/ icones / manifest de assets/ em cache-first com atualizacao em
   segundo plano. Videos NAO entram no cache (sao ~68 MB no total).
   Ao trocar uma foto ou icone, subir CACHE_NAME para v2, v3... */
var CACHE_NAME = 'jla-ishop-v1';
var CACHEABLE = /\/assets\/[^?#]+\.(?:jpg|jpeg|png|webp|webmanifest)$/i;

self.addEventListener('install', function (e) { self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin || !CACHEABLE.test(url.pathname)) return;
  e.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(e.request).then(function (hit) {
        var net = fetch(e.request).then(function (res) {
          if (res && res.ok) cache.put(e.request, res.clone());
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      });
    })
  );
});
