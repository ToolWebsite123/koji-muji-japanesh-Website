// GET /api/voice/similar?q=... — similar public ideas while typing (Step 3).

import { checkReadRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { findSimilar } from "@/lib/similar";
import { stageLabel } from "@/lib/ugc";
import { json, publicVoicesForSimilar } from "@/lib/ugc-server";


export async function GET(request: Request): Promise<Response> {
  const rate = checkReadRateLimit("similar", request);
  if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 60).trim();
  if (q.length < 2) return json({ ok: true, items: [] });
  try {
    const items = findSimilar(q, await publicVoicesForSimilar()).map((r) => ({ id: r.id, title: r.title, likes: r.likes, stage: stageLabel(r.stage) }));
    return json({ ok: true, items });
  } catch (err) {
    console.error("voice similar failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
