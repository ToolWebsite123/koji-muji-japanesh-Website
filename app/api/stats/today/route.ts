// GET /api/stats/today — real aggregate counts for the home page:
// today + this month totals, 吉凶 mix, 大大吉 remaining (Hook A + D).
// Aggregate numbers only. Cached 60 seconds in memory and by browsers/CDN.

import { checkReadRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { getPublicStats } from "@/lib/stats";

export async function GET(request: Request): Promise<Response> {
  const rate = checkReadRateLimit("stats", request);
  if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
  const stats = await getPublicStats();
  return new Response(JSON.stringify(stats ?? { draws: null }), {
    status: stats === null ? 503 : 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": stats === null ? "no-store" : "public, max-age=60",
    },
  });
}
