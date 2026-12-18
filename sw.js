const CACHE = "scannity-v8";
const CDN_CACHE = "scannity-cdn-v1";
const CDN_HOSTS = new Set([
  "cdn.jsdelivr.net",
  "cdnjs.cloudflare.com",
  "unpkg.com",
  "docs.opencv.org"
]);
const CORE = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./studio.js",
  "./storage.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE && key !== CDN_CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    if (!CDN_HOSTS.has(url.hostname)) return;

    event.respondWith(
      caches.open(CDN_CACHE).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;

        const response = await fetch(req);
        if (response.ok || response.type === "opaque") {
          await cache.put(req, response.clone());
        }
        return response;
      }).catch(() => new Response(
        "This optional engine has not been downloaded for offline use.",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
      ))
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put("./index.html", copy));
        return response;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
      }
      return response;
    }).catch(() => caches.match("./index.html")))
  );
});
