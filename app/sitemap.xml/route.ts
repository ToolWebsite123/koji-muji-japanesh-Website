// GET /sitemap.xml — the indexable pages (lib/seo-pages.ts) plus, only while
// KOTOBA_INDEXABLE is true, one page per fortune message (/kotoba/[id]).
// Absolute URLs from SITE_URL. Personal pages (/result, /draw, ...) are never listed.

import { KOTOBA_IDS } from "@/lib/kotoba";
import { absoluteUrl, INDEXED_PAGES } from "@/lib/seo";
import { KOTOBA_INDEXABLE } from "@/lib/seo-pages";

export const dynamic = "force-static";

export function GET(): Response {
  const pages = [
    ...INDEXED_PAGES,
    // Fortune-message pages: content last changed 2026-12-18 (git history
    // of app/kotoba/[id]/page.tsx; data/fortunes.json itself 2026-12-17).
    ...(KOTOBA_INDEXABLE
      ? KOTOBA_IDS.map((id) => ({ path: `/kotoba/${id}`, priority: 0.5, changeFrequency: "yearly" as const, lastModified: "2026-12-18" }))
      : []),
  ];
  const urls = pages
    .map(
      (p) =>
        `  <url>\n    <loc>${absoluteUrl(p.path)}</loc>\n    <lastmod>${p.lastModified}</lastmod>\n    <changefreq>${p.changeFrequency}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
