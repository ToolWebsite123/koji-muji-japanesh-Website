// Cache-Control policy, applied by middleware.ts.
//
// Static files whose names already say when they change (font files, OG
// images) are content-named, so browsers may keep them for a year,
// immutable. Fixed-name images/icons/manifest also get a year (no
// immutable: the name does not change when the file does).
// fonts.css keeps one name, so it is only kept for an hour; a glyph added
// by a deploy falls back to the phone's own font until then, never breaks.
//
// Public pages are prerendered at build time (force-static, see each
// app/**/page.tsx and prerender in vite.config.ts) and contain nothing
// personal, so they are public and Cloudflare-cacheable: browsers keep a
// page for 5 minutes, the Cloudflare edge for an hour, and stale copies may
// be served for a day while the edge revalidates. Date-dependent parts of
// those pages (today's 六曜, the 大安 countdown, ...) are not in the cached
// HTML at all; they are computed in the browser, so a cached page never
// shows yesterday's date.
//
// Everything else returns null and keeps the framework default
// (private, no-store): /draw, /result, /pair, /post, /voice, /history,
// /collection, /diary, /admin and every /api route stay dynamic and
// uncached, exactly as before.

export function staticCacheControl(pathname: string): string | null {
  if (pathname === "/fonts/fonts.css") return "public, max-age=3600";
  // Content-hashed file names: a changed file gets a new name, so immutable.
  if (/^\/fonts\/[^/]+\.woff2$/.test(pathname)) return "public, max-age=31536000, immutable";
  if (/^\/og\/[^/]+\.png$/.test(pathname)) return "public, max-age=31536000, immutable";
  // Images, icons, favicon and the manifest keep fixed names, so no
  // immutable — but they change rarely, so a year-long cache is fine
  // (replacing one under the same name needs a rename or a cache purge).
  if (pathname === "/manifest.webmanifest") return "public, max-age=31536000";
  if (/^\/(images|icons)\/.+\.(webp|png|jpe?g|svg|gif|avif)$/.test(pathname)) {
    return "public, max-age=31536000";
  }
  if (pathname === "/favicon.ico" || pathname === "/favicon.svg") {
    return "public, max-age=31536000";
  }
  return null;
}

export const PUBLIC_PAGE_CACHE_CONTROL =
  "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";

// Every prerendered public page. Keep in sync with the force-static pages:
// a page missing here is still prerendered, it just gets no public cache
// header; a dynamic page added here by mistake would be edge-cached, so
// only add pages that are force-static and contain nothing personal.
const PUBLIC_PAGES = new Set([
  "/",
  "/calendar",
  "/aisho",
  "/signs",
  "/love-type",
  "/soulmate",
  "/kataomoi",
  "/fukuen",
  "/shinnen",
  "/season",
  "/print",
  "/words",
  "/tools",
  "/kotoba",
  "/worry",
  "/faq",
  "/about-mikuji",
  // Legal / trust pages (app/(legal)/**)
  "/about",
  "/contact",
  "/disclaimer",
  "/external",
  "/privacy",
  "/terms",
  "/offline",
  // Static metadata routes
  "/llms.txt",
  "/robots.txt",
  // /sitemap.xml is dynamic since Group D (approved user fortunes are
  // appended from D1); the route sets its own short cache header.
]);

export function isPublicStaticPage(pathname: string): boolean {
  if (PUBLIC_PAGES.has(pathname)) return true;
  // /kotoba/[id] (427 prerendered messages) and /worry/[slug] (themes).
  // /kotoba/u<id> user messages are dynamic (approved/hidden without a
  // redeploy) and must never be edge-cached as static pages.
  if (/^\/kotoba\/u\d+$/.test(pathname)) return false;
  return /^\/(kotoba|worry)\/[^/]+$/.test(pathname);
}

export function pageCacheControl(pathname: string): string | null {
  return isPublicStaticPage(pathname) ? PUBLIC_PAGE_CACHE_CONTROL : null;
}
