// Service worker for 恋ことみくじ (PRD G7: install + offline page).
// - Pages: network first; if offline, the last saved copy, else /offline.
// - Built files, fonts, icons, OGP images: cache first (their names change when they change).
// - API calls are never cached.
// Push notifications are added in A4.

// Both lines are filled in by scripts/sw-precache.mjs after each build
const VERSION = "dev";
const PRECACHE = [];
const PAGES = `kk-pages-${VERSION}`;
const STATIC = `kk-static-${VERSION}`;
const OFFLINE_URL = "/offline";
const PAGES_MAX = 40;
// Never keep a copy of these pages (they redirect or change per request)
const NO_CACHE_PAGES = ["/draw", "/admin", "/api/", "/login", "/post"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES);
      const res = await fetch(OFFLINE_URL, { cache: "reload" });
      await pages.put(OFFLINE_URL, res.clone());
      // All built scripts and styles (about 30 files), so offline pages can start
      const statics = await caches.open(STATIC);
      await statics.addAll([...PRECACHE, "/icons/icon-192.png", "/favicon.svg", "/fonts/fonts.css", "/manifest.webmanifest"]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [PAGES, STATIC];
      for (const key of await caches.keys()) if (!keep.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function networkFirstPage(request) {
  const url = new URL(request.url);
  const cacheable = !NO_CACHE_PAGES.some((p) => url.pathname.startsWith(p));
  try {
    const res = await fetch(request);
    if (cacheable && res.ok && res.type === "basic") {
      const cache = await caches.open(PAGES);
      // Saved without the query string so ?utm_source=pwa matches the same page
      await cache.put(url.pathname, res.clone());
      trim(cache, PAGES_MAX);
    }
    return res;
  } catch {
    const cache = await caches.open(PAGES);
    return (
      (cacheable && (await cache.match(url.pathname, { ignoreVary: true }))) ||
      (await cache.match(OFFLINE_URL, { ignoreVary: true })) ||
      Response.error()
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  // The server adds "Vary: Origin"; module scripts send Origin, precached copies did not
  const hit = await cache.match(request, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }
  if (/^\/(_next\/static|fonts|icons|og)\//.test(url.pathname) || url.pathname === "/favicon.svg") {
    event.respondWith(cacheFirst(request));
  }
});
