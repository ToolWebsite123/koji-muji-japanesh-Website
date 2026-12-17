// POST /api/reaction — saves 刺さった (hit) / ピンとこない (miss) for a result (PRD F5).
// Only the person who drew the fortune (signed cookie) can react.

import * as z from "zod/mini";
import { DRAW_COOKIE, readCookie } from "@/lib/cookies";
import { getDb } from "@/lib/db";
import { isDrawOwner, isValidSlug } from "@/lib/results";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/ugc-server";
import { getViewerKey } from "@/lib/viewer";

const ReactionInput = z.object({
  slug: z.string().check(z.maxLength(16)),
  value: z.enum(["hit", "miss"]),
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "bad_request" }, 403);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = ReactionInput.safeParse(raw);
  if (!parsed.success || !isValidSlug(parsed.data.slug)) return json({ ok: false, error: "bad_request" }, 400);

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "reaction", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
    // Users can react only to their own fortune (draw cookie or user key)
    const cookieHeader = request.headers.get("Cookie");
    const row = await db
      .prepare("SELECT user_key FROM draws WHERE slug = ?")
      .bind(parsed.data.slug)
      .first<{ user_key: string | null }>();
    const owner =
      row &&
      (await isDrawOwner(
        { slug: parsed.data.slug, userKey: row.user_key },
        readCookie(cookieHeader, DRAW_COOKIE),
        await getViewerKey(cookieHeader),
      ));
    if (!owner) return json({ ok: false, error: "forbidden" }, 403);

    await db
      .prepare("UPDATE draws SET reaction = ? WHERE slug = ?")
      .bind(parsed.data.value, parsed.data.slug)
      .run();
    return json({ ok: true });
  } catch (err) {
    console.error("reaction failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
