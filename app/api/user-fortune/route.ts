// /api/user-fortune — みんなの恋ことば (Group D item 4).
// POST: submit one fortune message from the /post fortune tab. It starts
// `pending` and is never public until the owner approves it in /admin.
// Same safety stack as /api/post (same-origin, Turnstile, NG/contact
// rejection, care path, per-device daily limit) plus a per-IP hashed
// rate limit, pending caps, and a duplicate hash (also against the 427
// bundled fortunes). Plain text only: URLs are rejected at submission,
// so no user link is ever rendered.
// GET: newest approved messages for the /kotoba list section (60 s
// cached in lib/user-fortune-list.ts; public data only).

import { env } from "cloudflare:workers";
import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { FORTUNES } from "@/lib/fortunes";
import { checkNickname } from "@/lib/ng-words";
import { NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { checkRateLimit, clientIp, ipHash, rateLimitedResponse } from "@/lib/rate-limit";
import { fortuneDayStartMs } from "@/lib/time";
import { checkUgcText, needsCare } from "@/lib/ugc-check";
import { deviceKey, json, maybeCleanupUgc, sameOrigin } from "@/lib/ugc-server";
import { checkTurnstile } from "@/lib/turnstile";
import {
  checkUserFortuneBody,
  hasGuaranteeWording,
  isUserFortuneGenderSuit,
  isUserFortuneLevel,
  normalizeForDuplicate,
  normalizeUserFortuneBody,
  parseUserFortuneSituations,
  userFortuneBodyHash,
  USER_FORTUNE_MAX,
  USER_FORTUNE_PENDING_GLOBAL,
  USER_FORTUNE_PENDING_PER_DEVICE,
  USER_FORTUNES_PER_DAY,
} from "@/lib/user-fortune";
import { getApprovedUserFortunes } from "@/lib/user-fortune-list";

const Input = z.object({
  body: z.string().check(z.maxLength(USER_FORTUNE_MAX * 16)), // UTF-16 cap; grapheme limit in code
  nickname: z.optional(z.string().check(z.maxLength(NICKNAME_INPUT_MAX_LENGTH))),
  level: z.string(),
  situations: z.optional(z.array(z.string()).check(z.maxLength(8))),
  genderSuit: z.optional(z.string()),
  agree: z.boolean(),
  token: z.string(),
});

// The 427 bundled messages, normalized the same way as submissions, so a
// copy of our own fortune is refused as a duplicate.
const BUNDLED_NORMALIZED = new Set(FORTUNES.map((f) => normalizeForDuplicate(f.text.join("\n"))));

export async function GET(): Promise<Response> {
  try {
    const items = await getApprovedUserFortunes();
    return new Response(JSON.stringify({ ok: true, items }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=60, s-maxage=60",
      },
    });
  } catch (err) {
    console.error("user fortune list failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}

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
  const body = normalizeUserFortuneBody(p.data.body);
  const nickname = (p.data.nickname ?? "").trim();
  const situations = parseUserFortuneSituations(p.data.situations ?? []);
  const genderSuit = p.data.genderSuit ?? "everyone";
  if (
    !p.data.agree ||
    !isUserFortuneLevel(p.data.level) ||
    situations === null ||
    !isUserFortuneGenderSuit(genderSuit)
  ) {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const bodyErr = checkUserFortuneBody(p.data.body);
  if (bodyErr) return json({ ok: false, error: bodyErr }, 400);
  if (checkNickname(nickname)) return json({ ok: false, error: "nickname" }, 400);
  const care = needsCare(body);
  if (!care) {
    const e = checkUgcText(body);
    if (e) return json({ ok: false, error: e }, 400);
    if (BUNDLED_NORMALIZED.has(normalizeForDuplicate(body))) {
      return json({ ok: false, error: "duplicate" }, 400);
    }
  }

  if (!(await checkTurnstile(request, p.data.token, env.TURNSTILE_SECRET))) {
    return json({ ok: false, error: "turnstile" }, 400);
  }
  const device = await deviceKey(request);
  if (!device) return json({ ok: false, error: "server" }, 500);

  try {
    const db = await getDb();
    const now = Date.now();
    const hash = await userFortuneBodyHash(body);
    const ip_hash = await ipHash(clientIp(request));
    const insert = (hidden: number, careFlag: number) =>
      db
        .prepare(
          `INSERT INTO user_fortunes
             (body, body_hash, nickname, level, situations, audience, guarantee_flag, hidden, care, device_key, ip_hash, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
        )
        .bind(
          body,
          hash,
          nickname,
          p.data.level,
          JSON.stringify(situations),
          genderSuit,
          hasGuaranteeWording(body) ? 1 : 0,
          hidden,
          careFlag,
          device.key,
          ip_hash,
          now,
        )
        .first<{ id: number }>();

    // Someone in pain always gets the help lines, even over the limits
    if (care) {
      const today = await db
        .prepare("SELECT COUNT(*) AS n FROM user_fortunes WHERE device_key = ? AND created_at >= ?")
        .bind(device.key, fortuneDayStartMs(now))
        .first<{ n: number }>();
      if ((today?.n ?? 0) < USER_FORTUNES_PER_DAY * 2) await insert(1, 1);
      return json({ ok: true, care: true }, 200, device.setCookie);
    }

    const rate = await checkRateLimit(db, "user-fortune", request, now);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);

    const counts = await db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM user_fortunes WHERE device_key = ? AND created_at >= ?) AS today,
           (SELECT COUNT(*) FROM user_fortunes WHERE device_key = ? AND moderation = 'pending' AND care = 0) AS mine_pending,
           (SELECT COUNT(*) FROM user_fortunes WHERE moderation = 'pending' AND care = 0) AS global_pending,
           (SELECT COUNT(*) FROM user_fortunes WHERE body_hash = ? AND moderation IN ('pending', 'approved')) AS duplicates`,
      )
      .bind(device.key, fortuneDayStartMs(now), device.key, hash)
      .first<{ today: number; mine_pending: number; global_pending: number; duplicates: number }>();
    if ((counts?.duplicates ?? 0) > 0) return json({ ok: false, error: "duplicate" }, 400, device.setCookie);
    if ((counts?.today ?? 0) >= USER_FORTUNES_PER_DAY) return json({ ok: false, error: "limit" }, 429, device.setCookie);
    if ((counts?.mine_pending ?? 0) >= USER_FORTUNE_PENDING_PER_DEVICE) {
      return json({ ok: false, error: "pending_limit" }, 429, device.setCookie);
    }
    if ((counts?.global_pending ?? 0) >= USER_FORTUNE_PENDING_GLOBAL) {
      return json({ ok: false, error: "queue_full" }, 429, device.setCookie);
    }

    const row = await insert(0, 0);
    await maybeCleanupUgc(db, now);
    return json({ ok: true, id: row?.id }, 200, device.setCookie);
  } catch (err) {
    console.error("user fortune create failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
