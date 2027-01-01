// Service worker for 恋ことみくじ (PRD G7: install + offline page).
// - Pages: network first (one retry); if the network really fails, the last
//   saved copy of that page, else /offline. A slow or shaky connection must
//   never show the offline page while the site is reachable.
// - Built files, fonts, icons, OGP images: cache first (their names change when they change).
// - API calls are never cached.
// Push notifications are added in A4.

// Both lines are filled in by scripts/sw-precache.mjs after each build
const VERSION = "dev";
const PRECACHE = [];
// The pages cache is NOT versioned per deploy: it must survive deploys,
// otherwise every deploy wipes the saved home page and one failed request
// shows /offline. Only the static cache is versioned, because built file
// names change. (kk-pages -> kk-pages-v2 was a one-time rename, 2027-01-01
// audit C4: the old cache could hold saved copies of personal pages, so
// activate deletes it whole instead of trying to pick entries out.)
const PAGES = "kk-pages-v2";
const STATIC = `kk-static-${VERSION}`;
const OFFLINE_URL = "/offline";
const PAGES_MAX = 40;
// Never keep a copy of these pages: they redirect, change per request, or
// are personal (a result, history, diary, collection or pair page can show
// a nickname / result that must not stay on a shared device).
const NO_CACHE_PAGES = [
  "/draw",
  "/admin",
  "/api/",
  "/post",
  "/result",
  "/history",
  "/diary",
  "/collection",
  "/pair",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES);
      // Save the offline page and the home page, so a failed first request
      // after an update still has something real to show. One failure here
      // must not block the whole install (that would keep the old worker).
      await Promise.allSettled(
        [OFFLINE_URL, "/"].map(async (path) => {
          const res = await fetch(path, { cache: "reload" });
          if (res.ok) await pages.put(path, res.clone());
        }),
      );
      // All built scripts and styles (about 30 files), so offline pages can start.
      // addAll is all-or-nothing: one 404 during a deploy would fail the
      // install and leave the old worker in charge, so add files one by one.
      const statics = await caches.open(STATIC);
      await Promise.allSettled(
        [...PRECACHE, "/icons/icon-192.png", "/favicon.svg", "/fonts/fonts.css", "/manifest.webmanifest"].map((path) =>
          statics.add(path),
        ),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [PAGES, STATIC];
      for (const key of await caches.keys()) if (!keep.includes(key)) await caches.delete(key);
      // Purge any saved copy of a NO_CACHE page (e.g. saved by an older
      // worker before a path joined the list), so personal pages never
      // linger in the pages cache after an update.
      try {
        const pages = await caches.open(PAGES);
        for (const req of await pages.keys()) {
          const { pathname } = new URL(req.url);
          if (NO_CACHE_PAGES.some((p) => pathname.startsWith(p))) await pages.delete(req);
        }
      } catch {
        // Cache unavailable: nothing saved to purge.
      }
      await self.clients.claim();
    })(),
  );
});

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function savePageCopy(pathname, res) {
  // Saving a copy must never turn a good network response into the offline
  // page, so every error here is swallowed.
  try {
    const cache = await caches.open(PAGES);
    // Saved without the query string so ?utm_source=pwa matches the same page
    await cache.put(pathname, res.clone());
    await trim(cache, PAGES_MAX);
  } catch {
    // Cache full or unavailable: the page itself still loads from network.
  }
}

async function networkFirstPage(request) {
  const url = new URL(request.url);
  const cacheable = !NO_CACHE_PAGES.some((p) => url.pathname.startsWith(p));
  // Two tries: one dropped request on a shaky connection is not "offline".
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(request);
      if (cacheable && res.ok && res.type === "basic") {
        await savePageCopy(url.pathname, res);
      }
      // A 5xx during a deploy: prefer the last saved copy if we have one.
      if (res.status >= 500 && cacheable) {
        const cache = await caches.open(PAGES);
        const saved = await cache.match(url.pathname, { ignoreVary: true });
        if (saved) return saved;
      }
      return res;
    } catch {
      if (attempt === 0) continue;
    }
  }
  const cache = await caches.open(PAGES);
  return (
    (cacheable && (await cache.match(url.pathname, { ignoreVary: true }))) ||
    (await cache.match(OFFLINE_URL, { ignoreVary: true })) ||
    Response.error()
  );
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  // The server adds "Vary: Origin"; module scripts send Origin, precached copies did not
  const hit = await cache.match(request, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone()).catch(() => {});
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
  if (/^\/(_next\/static|fonts|icons|og|guide-steps)\//.test(url.pathname) || url.pathname === "/favicon.svg") {
    event.respondWith(cacheFirst(request));
  }
});

// Morning reminder (Hook E): only shown when the owner sends a push to
// opted-in subscriptions; night sending is blocked server-side.
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = {}; }
  const title = data.title || "恋ことみくじ";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "今日の恋みくじをひいてみませんか。",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: data.url || "/draw" },
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/draw";
  event.waitUntil(clients.openWindow(url));
});
