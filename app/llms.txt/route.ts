// GET /llms.txt — plain-text site summary for AI crawlers (lib/llms-txt.ts).
// Dynamic since audit H8: /post and /voice are listed only while their
// board has a public item (lib/board-indexing.ts, same gate as sitemap
// and their robots meta), so this must not be prerendered or put in the
// public edge-cache list (lib/cache-headers.ts PUBLIC_PAGES). Short
// cache like /sitemap.xml; D1 failure counts as empty boards (the safe
// side, same as the sitemap).

import { getBoardPublicCounts } from "@/lib/board-indexing";
import { buildLlmsTxt } from "@/lib/llms-txt";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const body = buildLlmsTxt(await getBoardPublicCounts());
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=60, s-maxage=60" },
  });
}
