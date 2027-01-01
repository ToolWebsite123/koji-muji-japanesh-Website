// GET /api/print?n=30&s=123 — the slips for one print sheet set.
// The /print page itself ships no slips; the browser asks here only when the
// visitor makes a sheet, so the first HTML stays light. Same seed = same
// slips for everyone, so a seeded answer is public and cacheable for a day
// (free plan friendly). Without a seed the server picks one and the answer
// is not cached, so 「別の言葉にする」 never repeats from a cache.

import { FORTUNES } from "@/lib/fortunes";
import { clampCount, newPrintSeed, parseSeed, pickPrintSlips } from "@/lib/print";
import { checkReadRateLimit, rateLimitedResponse } from "@/lib/rate-limit";

export function GET(request: Request): Response {
  const rate = checkReadRateLimit("print", request);
  if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
  const q = new URL(request.url).searchParams;
  const n = clampCount(q.get("n"));
  const seed = parseSeed(q.get("s"));
  const usedSeed = seed ?? newPrintSeed();
  const slips = pickPrintSlips(n, usedSeed, FORTUNES);
  return new Response(JSON.stringify({ n, seed: usedSeed, slips }), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": seed ? "public, max-age=86400" : "no-store",
    },
  });
}
