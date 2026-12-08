// GET /api/stats/today — "今日ひかれた恋みくじ" counter (PRD G1, Section 12).
// Cached for 60 seconds in memory and by browsers / the CDN.

import { getTodayDrawCount } from "@/lib/stats";
import { fortuneDay } from "@/lib/time";

export async function GET(): Promise<Response> {
  const draws = await getTodayDrawCount();
  return new Response(JSON.stringify({ day: fortuneDay(), draws }), {
    status: draws === null ? 503 : 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": draws === null ? "no-store" : "public, max-age=60",
    },
  });
}
