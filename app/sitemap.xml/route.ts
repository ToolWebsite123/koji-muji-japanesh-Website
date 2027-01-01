// GET /sitemap.xml — the indexable pages (lib/seo-pages.ts) plus, only while
// KOTOBA_INDEXABLE is true, one page per fortune message (/kotoba/[id]).
// Absolute URLs from SITE_URL. Personal pages (/result, /draw, ...) are never listed.
// This is the ONE sitemap (audit H9): the orphan sub-sitemaps
// (/sitemap-pages.xml, /sitemap-kotoba.xml, /sitemap-love-type.xml)
// duplicated this list without being referenced by robots.txt or an
// index, so they were removed — ~518 URLs is far under the 50,000
// limit; split again only if the site outgrows one file.

import { filterBoardPages, getBoardPublicCounts } from "@/lib/board-indexing";
import { KOTOBA_IDS } from "@/lib/kotoba";
import { LOVE_TYPE_PAIRS, pairHref } from "@/lib/love-type-pairs";
import { absoluteUrl, INDEXED_PAGES } from "@/lib/seo";
import { KOTOBA_INDEXABLE } from "@/lib/seo-pages";
import { userFortuneHref } from "@/lib/user-fortune";
import { getApprovedUserFortuneSitemap } from "@/lib/user-fortune-list";

// Dynamic since Group D: approved みんなの恋ことば pages (/kotoba/u<id>)
// are appended from D1 through the 60 s cached lookup. If D1 is
// unreachable the static pages are still served.
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  let userFortunes: { id: number; lastModified: string }[] = [];
  try {
    userFortunes = await getApprovedUserFortuneSitemap();
  } catch (err) {
    console.error("sitemap user fortunes failed", err);
  }
  // /post and /voice are listed only while indexable (at least one
  // approved public item); the same counts drive their noindex metadata
  // (lib/board-indexing.ts), so sitemap and robots meta always agree.
  const boardCounts = await getBoardPublicCounts();
  const pages = [
    ...filterBoardPages(INDEXED_PAGES, boardCounts),
    // Fortune-message pages: detail pages improved 2026-12-21 (Group C:
    // card image, tags, share, CreativeWork JSON-LD).
    // Love-type pair pages: 36 unordered pairs, content written 2026-12-21
    // (lib/love-type-pairs.ts). Titles target 恋愛タイプ相性, never 相性占い.
    ...LOVE_TYPE_PAIRS.map((pair) => ({
      path: pairHref(pair),
      priority: 0.5,
      changeFrequency: "monthly" as const,
      lastModified: "2026-12-21",
    })),
    ...(KOTOBA_INDEXABLE
      ? KOTOBA_IDS.map((id) => ({ path: `/kotoba/${id}`, priority: 0.5, changeFrequency: "yearly" as const, lastModified: "2026-12-21" }))
      : []),
    // Approved user fortunes only (pending/rejected/hidden never listed)
    ...userFortunes.map((f) => ({
      path: userFortuneHref(f.id),
      priority: 0.4,
      changeFrequency: "monthly" as const,
      lastModified: f.lastModified,
    })),
  ];
  const urls = pages
    .map(
      (p) =>
        `  <url>\n    <loc>${absoluteUrl(p.path)}</loc>\n    <lastmod>${p.lastModified}</lastmod>\n    <changefreq>${p.changeFrequency}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=60, s-maxage=60" },
  });
}
