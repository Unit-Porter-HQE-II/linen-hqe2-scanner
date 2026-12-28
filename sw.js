// Linen HQE II Scanner — Service Worker (v10)
// Developed & Maintained by PPK George Chan, Unit Porter HQE II
const CACHE_NAME = "linen-hqe2-v10";
const STATIC_ASSETS = [
// ... existing code ...
  // Network-first for HTML (bypassing GitHub Pages HTTP cache) so updates load immediately
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) {
    event.respondWith(
      fetch(new Request(req.url, { cache: "no-cache" }))
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put("./index.html", clone));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Cache-first for static assets (icons, manifest)
// ... existing code ...
