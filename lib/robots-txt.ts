// /robots.txt body. Admin and API are not for search engines, and
// neither are /kotoba search variants (?q=...): free-text queries are
// an infinite faceted space (audit H9). The plain list and ?page=N
// stay crawlable — the pattern only matches a q= parameter. Filtered
// ?status= / ?kikkyo= variants are a finite set and already carry
// client-side noindex,follow + the plain /kotoba canonical
// (app/kotoba/KotobaIndex.tsx), so they are not disallowed here (a
// disallow would hide that noindex from crawlers).

import { absoluteUrl } from "./seo";

export function buildRobotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /api/",
    "Disallow: /kotoba?*q=",
    "",
    `Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    "",
  ].join("\n");
}
