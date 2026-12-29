// US Construction Projects — service worker (uscp-v1)
// Static assets: cache-first. HTML and leads-data.js: network-first (never stale leads).
const CACHE = "uscp-v1";
const CORE = ["/", "/index.html", "/icon-192.png", "/icon-512.png",
  "/apple-touch-icon.png", "/manifest.webmanifest", "/logo.svg", "/favicon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  const isDoc = e.request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname === "/";
  const isData = url.pathname.endsWith("leads-data.js") || url.pathname.endsWith("properties-data.js");
  if (isDoc || isData) {
    // network-first, fall back to cache when offline
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
  } else {
    // cache-first for static assets
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then((hit) =>
        hit || fetch(e.request).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
      )
    );
  }
});
