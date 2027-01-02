// POST /api/voice — new idea for みんなの声ボード (Step 3).
// Every post waits for the owner's approval in /admin before anyone can see it.

import { env } from "cloudflare:workers";
import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { checkNickname } from "@/lib/ng-words";
import { charCount, NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { fortuneDayStartMs } from "@/lib/time";
import { BODY_MAX, POSTS_PER_DAY, TITLE_MAX, VOICE_CATEGORIES } from "@/lib/ugc";
import { checkUgcText, needsCare } from "@/lib/ugc-check";
import { deviceKey, json, maybeCleanupUgc, sameOrigin } from "@/lib/ugc-server";
import { checkTurnstile } from "@/lib/turnstile";

const Input = z.object({
  category: z.enum(VOICE_CATEGORIES.map((c) => c.id) as [string, ...string[]]),
  title: z.string().check(z.maxLength(TITLE_MAX * 2)),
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
  const title = p.data.title.trim();
  const body = p.data.body.trim();
  const nickname = (p.data.nickname ?? "").trim();
  if (!title || !body || charCount(title) > TITLE_MAX || charCount(body) > BODY_MAX) {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (checkNickname(nickname)) return json({ ok: false, error: "nickname" }, 400);
  for (const t of [title, body]) {
    const e = checkUgcText(t);
    if (e) return json({ ok: false, error: e }, 400);
  }
  // Someone in pain: don't publish, show help lines instead (browser shows them)
  if (needsCare(title) || needsCare(body)) return json({ ok: false, error: "care" }, 400);

  if (!(await checkTurnstile(request, p.data.token, env.TURNSTILE_SECRET))) {
    return json({ ok: false, error: "turnstile" }, 400);
  }
  const device = await deviceKey(request);
  if (!device) return json({ ok: false, error: "server" }, 500);

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "voice", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec, device.setCookie);
    const now = Date.now();
    const today = await db
      .prepare("SELECT COUNT(*) AS n FROM voices WHERE device_key = ? AND created_at >= ?")
      .bind(device.key, fortuneDayStartMs(now))
      .first<{ n: number }>();
    if ((today?.n ?? 0) >= POSTS_PER_DAY) return json({ ok: false, error: "limit" }, 429, device.setCookie);
    const row = await db
      .prepare("INSERT INTO voices (category, title, body, nickname, device_key, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING id")
      .bind(p.data.category, title, body, nickname, device.key, now)
      .first<{ id: number }>();
    await maybeCleanupUgc(db, now);
    return json({ ok: true, id: row?.id }, 200, device.setCookie);
  } catch (err) {
    console.error("voice create failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
