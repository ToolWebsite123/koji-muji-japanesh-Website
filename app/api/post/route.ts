// POST /api/post — anonymous love story for みんなの恋の声 (Step 4).
// Same safety rules as /api/voice. Words of serious distress are never published:
// the post is kept hidden (care = 1) and the writer gets help lines instead.

import { env } from "cloudflare:workers";
import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { checkNickname } from "@/lib/ng-words";
import { charCount, NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { fortuneDayStartMs } from "@/lib/time";
import { POST_MIN, BODY_MAX, POSTS_PER_DAY } from "@/lib/ugc";
import { checkUgcText, needsCare } from "@/lib/ugc-check";
import { deviceKey, json, maybeCleanupUgc, sameOrigin } from "@/lib/ugc-server";
import { checkTurnstile } from "@/lib/turnstile";

const Input = z.object({
  body: z.string().check(z.maxLength(BODY_MAX * 2)),
  nickname: z.optional(z.string().check(z.maxLength(NICKNAME_INPUT_MAX_LENGTH))), // UTF-16 cap; 16-grapheme limit is checkNickname below
  token: z.string().check(z.maxLength(2048)),
});

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const p = Input.safeParse(raw);
  if (!p.success) return json({ ok: false, error: "bad_request" }, 400);
  const body = p.data.body.trim();
  const nickname = (p.data.nickname ?? "").trim();
  if (charCount(body) < POST_MIN || charCount(body) > BODY_MAX) return json({ ok: false, error: "bad_request" }, 400);
  if (checkNickname(nickname)) return json({ ok: false, error: "nickname" }, 400);
  const care = needsCare(body);
  if (!care) {
    const e = checkUgcText(body);
    if (e) return json({ ok: false, error: e }, 400);
  }

  if (!(await checkTurnstile(request, p.data.token, env.TURNSTILE_SECRET))) {
    return json({ ok: false, error: "turnstile" }, 400);
  }
  const device = await deviceKey(request);
  if (!device) return json({ ok: false, error: "server" }, 500);

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "post", request);
    // Someone in pain always gets the help lines (care branch below, with
    // its own insert cap), even when this IP is over the rate limit
    if (!rate.ok && !care) return rateLimitedResponse(rate.retryAfterSec, device.setCookie);
    const now = Date.now();
    const today = await db
      .prepare("SELECT COUNT(*) AS n FROM posts WHERE device_key = ? AND created_at >= ?")
      .bind(device.key, fortuneDayStartMs(now))
      .first<{ n: number }>();
    // Someone in pain always gets the help lines, even over the daily limit
    if (care) {
      if ((today?.n ?? 0) < POSTS_PER_DAY * 2) {
        await db
          .prepare("INSERT INTO posts (body, nickname, hidden, care, device_key, created_at) VALUES (?, ?, 1, 1, ?, ?)")
          .bind(body, nickname, device.key, now)
          .run();
      }
      return json({ ok: true, care: true }, 200, device.setCookie);
    }
    if ((today?.n ?? 0) >= POSTS_PER_DAY) return json({ ok: false, error: "limit" }, 429, device.setCookie);
    const row = await db
      .prepare("INSERT INTO posts (body, nickname, device_key, created_at) VALUES (?, ?, ?, ?) RETURNING id")
      .bind(body, nickname, device.key, now)
      .first<{ id: number }>();
    await maybeCleanupUgc(db, now);
    return json({ ok: true, id: row?.id }, 200, device.setCookie);
  } catch (err) {
    console.error("post create failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
