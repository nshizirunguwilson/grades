// Minimal service worker — cache-first for hashed Vite assets, stale-
// while-revalidate for the HTML shell. Bumping CACHE_VERSION evicts the
// old cache.

const CACHE_VERSION = "grades-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Don't try to cache cross-origin (Google Fonts etc.) — let the
  // browser handle them. They'll work online or fall back to system
  // fonts offline.
  if (url.origin !== self.location.origin) return;

  // HTML / navigation: stale-while-revalidate.
  if (req.mode === "navigate" || req.headers.get("accept")?.includes("text/html")) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match("./index.html");
        const fetchPromise = fetch(req)
          .then((res) => {
            if (res.ok) cache.put("./index.html", res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      }),
    );
    return;
  }

  // Hashed Vite assets / manifest / icon: cache-first.
  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        return cached || new Response("Offline", { status: 503 });
      }
    }),
  );
});
