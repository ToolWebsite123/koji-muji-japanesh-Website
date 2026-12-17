// POST /api/pair — create a ふたりみくじ 24-hour share link for your own
// result. Only the person who drew the fortune (signed cookie / user key)
// can create one. The response carries the random token once; D1 keeps only
// its hash (lib/pair.ts). No nickname or personal data is in the link.

import * as z from "zod/mini";
import { DRAW_COOKIE, readCookie } from "@/lib/cookies";
import { getDb } from "@/lib/db";
import { createPairLink } from "@/lib/pair";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { isDrawOwner, isValidSlug } from "@/lib/results";
import { sameOrigin } from "@/lib/ugc-server";
import { getViewerKey } from "@/lib/viewer";

const PairInput = z.object({ slug: z.string().check(z.maxLength(16)) });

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
  const parsed = PairInput.safeParse(raw);
  if (!parsed.success || !isValidSlug(parsed.data.slug)) return json({ ok: false, error: "bad_request" }, 400);

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "pair", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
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

    const { token, expiresAt } = await createPairLink(db, parsed.data.slug);
    return json({ ok: true, path: `/pair/${token}`, expiresAt });
  } catch (err) {
    console.error("pair link failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
