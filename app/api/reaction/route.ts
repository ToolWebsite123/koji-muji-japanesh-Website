// POST /api/reaction — saves 刺さった (hit) / ピンとこない (miss) for a result (PRD F5).
// Only the person who drew the fortune (signed cookie) can react.

import * as z from "zod/mini";
import { DRAW_COOKIE, readCookie } from "@/lib/cookies";
import { getDb } from "@/lib/db";
import { getCookieDraw, isValidSlug } from "@/lib/results";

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
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = ReactionInput.safeParse(raw);
  if (!parsed.success || !isValidSlug(parsed.data.slug)) return json({ ok: false, error: "bad_request" }, 400);

  // The cookie must belong to this result: users can react only to their own fortune
  const cookie = await getCookieDraw(readCookie(request.headers.get("Cookie"), DRAW_COOKIE));
  if (!cookie || cookie.s !== parsed.data.slug) return json({ ok: false, error: "forbidden" }, 403);

  try {
    const db = await getDb();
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
