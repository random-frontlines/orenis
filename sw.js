// Orenis PWA service worker (network-first shell cache, never caches API calls)
const CACHE = "orenis-pwa-v1";
const SHELL = [
  "./chat.html",
  "./manifest.json",
  "./assets/brand.css",
  "./assets/brand.js",
  "./assets/chat.css",
  "./assets/chat.js",
  "./assets/petals.css",
  "./assets/petals.js",
  "./assets/orenis-logo.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never intercept CDN or Worker API calls
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((m) => m || caches.match("./chat.html")))
  );
});
