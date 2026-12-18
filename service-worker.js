const CACHE_NAME = "boc-phone-v30";
const BASE = "/telefon-oyunlari/";
const CORE_FILES = [
  BASE,
  BASE + "index.html",
  BASE + "telefon.html",
  BASE + "kitap.html",
  BASE + "akvaryum.html",
  BASE + "palyaco.png",
  BASE + "manifest.json",
  BASE + "oda.jpeg",
  BASE + "kutu.png",
  BASE + "pencere.png",
  BASE + "telefonarkaplan.jpeg",
  BASE + "görsel1.jpeg",
  BASE + "görsel2.jpeg",
  BASE + "görsel3.jpeg",
  BASE + "görsel4.jpeg",
  BASE + "görsel5.jpeg",
  BASE + "sayfa1.png",
  BASE + "sayfa2.png",
  BASE + "sayfa3.png",
  BASE + "js/app.js",
  BASE + "assets/icon-192.png",
  BASE + "assets/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match(BASE + "index.html");
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
