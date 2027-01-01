import { LOVE_TYPE_PAIRS, pairHref } from "@/lib/love-type-pairs";
import { sitemapXml } from "@/lib/sitemap-xml";
export const dynamic = "force-static";
export function GET() {
  return sitemapXml(LOVE_TYPE_PAIRS.map((pair) => ({ path: pairHref(pair), priority: 0.5, changeFrequency: "monthly", lastModified: "2026-12-21" })));
}
