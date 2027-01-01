import { filterBoardPages, getBoardPublicCounts } from "@/lib/board-indexing";
import { INDEXED_PAGES } from "@/lib/seo";
import { sitemapXml } from "@/lib/sitemap-xml";
export const dynamic = "force-dynamic";
export async function GET() {
  return sitemapXml(filterBoardPages(INDEXED_PAGES, await getBoardPublicCounts()));
}
