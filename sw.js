// Linen HQE II Scanner — Service Worker (v16)
// Developed & Maintained by PPK George Chan, Unit Porter HQE II
const CACHE_NAME = "linen-hqe2-v16";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(
        STATIC_ASSETS.map(url =>
          fetch(new Request(url, { cache: "reload" })).then(res => {
            if (res && res.ok) return cache.put(url, res);
          })
        )
      )
    )
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Never intercept Google Apps Script or external API calls
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML navigation so updates load immediately
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) {
    event.respondWith(
      fetch(new Request(req.url, { cache: "no-cache" }))
        .then(res => {
          if (res && res.ok) {
            const cloneIndex = res.clone();
            const cloneRoot = res.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put("./index.html", cloneIndex);
              cache.put("./", cloneRoot);
            });
          }
          return res;
        })
        .catch(() => caches.match("./index.html").then(r => r || caches.match("./")))
    );
    return;
  }

  // Stale-while-revalidate for static assets (icons, manifest) with status guard
  event.respondWith(
    caches.match(req).then(cached => {
      const networkFetch = fetch(req).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
        }
        return res;
      }).catch(() => cached);

      return cached || networkFetch;
    })
  );
});
