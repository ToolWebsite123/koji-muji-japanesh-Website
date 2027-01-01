// POST /api/draw — gives today's fortune (PRD F4, Section 12 "Draw logic").
// Runs only on the server, so nobody can cheat from the browser.

import { env } from "cloudflare:workers";
import * as z from "zod/mini";
import { isTaian } from "@/lib/calendar";
import {
  DRAW_COOKIE,
  DRAW_COOKIE_MAX_AGE,
  readCookie,
  serializeCookie,
  signCookie,
  verifyCookie,
} from "@/lib/cookies";
import { getDb } from "@/lib/db";
import {
  DAIDAIKICHI_DAILY_LIMIT,
  pruneRecent,
  randomSlug,
  rollDaidaikichi,
  rollNormalKikkyo,
  secureRandom,
  selectFortune,
} from "@/lib/draw";
import { FORTUNES } from "@/lib/fortunes";
import type { Kikkyo } from "@/lib/kikkyo";
import { checkNickname } from "@/lib/ng-words";
import { NICKNAME_INPUT_MAX_LENGTH, normalizeProfile } from "@/lib/profile";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { addDays, fortuneDay } from "@/lib/time";
import { sameOrigin } from "@/lib/ugc-server";
import { ANON_KEEP_DAYS, anonKeyCookie, newAnonKey, readAnonKey } from "@/lib/user-key";

// Privacy policy (/privacy): results are deleted after 1 year
const RESULT_KEEP_DAYS = 365;

// 1. Input shape check (zod). Unknown option values become "ひみつ" later.
const DrawInput = z.object({
  nickname: z.string().check(z.maxLength(NICKNAME_INPUT_MAX_LENGTH)), // UTF-16 cap; 16-grapheme limit is checkNickname below
  honorific: z.string().check(z.maxLength(32)),
  gender: z.string().check(z.maxLength(32)),
  targetGender: z.string().check(z.maxLength(32)),
  lifeStage: z.string().check(z.maxLength(32)),
  relation: z.string().check(z.maxLength(32)),
  status: z.string().check(z.maxLength(32)),
  blur: z.boolean(),
  slip: z.optional(z.number()),
});

export type DrawResponse =
  | { ok: true; slug: string; kikkyo: Kikkyo; already: boolean }
  | { ok: false; error: "bad_request" | "nickname" | "server"; code?: string };

function json(body: DrawResponse, status = 200, setCookies: string[] = []): Response {
  const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
  for (const c of setCookies) headers.append("Set-Cookie", c);
  return new Response(JSON.stringify(body), { status, headers });
}

function isUniqueError(err: unknown): boolean {
  return String(err).includes("UNIQUE constraint failed");
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "bad_request" }, 403);
  const secret = env.COOKIE_SECRET;
  if (!secret) {
    console.error("COOKIE_SECRET is not set");
    return json({ ok: false, error: "server" }, 500);
  }

  // 1. Validate input
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = DrawInput.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: "bad_request" }, 400);
  const profile = normalizeProfile(parsed.data);
  const nicknameError = checkNickname(profile.nickname);
  if (nicknameError) return json({ ok: false, error: "nickname", code: nicknameError }, 400);

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "draw", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
    const day = fortuneDay(); // resets at 04:00 JST
    const secure = new URL(request.url).protocol === "https:";
    const cookieHeader = request.headers.get("Cookie");
    const cookies: string[] = [];

    // 2. User key: anonymous signed cookie for this device (no login on this site)
    let userKey = await readAnonKey(cookieHeader, secret);
    if (!userKey) {
      userKey = newAnonKey();
      cookies.push(await anonKeyCookie(userKey, secret, secure));
    }

    const cookie = await verifyCookie(readCookie(cookieHeader, DRAW_COOKIE), secret);
    // Recent fortunes for the 30-day rule: from the cookie and from the database
    const since = addDays(day, -30);
    const { results: recentRows } = await db
      .prepare("SELECT fortune_id, draw_date FROM draws WHERE user_key = ? AND draw_date > ?")
      .bind(userKey, since)
      .all<{ fortune_id: string; draw_date: string }>();
    const recent = pruneRecent(
      [...(cookie?.r ?? []), ...recentRows.map((r): [string, string] => [r.fortune_id, r.draw_date])],
      day,
    );

    // Keeps the draw cookie in step with the database
    const drawCookie = async (slug: string, list: [string, string][]) =>
      serializeCookie(DRAW_COOKIE, await signCookie({ d: day, s: slug, r: list }, secret), {
        maxAge: DRAW_COOKIE_MAX_AGE,
        secure,
      });

    // 3. Already drew today? Return the same result.
    const findToday = () =>
      db
        .prepare("SELECT slug, kikkyo FROM draws WHERE user_key = ? AND draw_date = ?")
        .bind(userKey, day)
        .first<{ slug: string; kikkyo: Kikkyo }>();
    const sameAsBefore = async (row: { slug: string; kikkyo: Kikkyo }) => {
      cookies.push(await drawCookie(row.slug, recent));
      return json({ ok: true, slug: row.slug, kikkyo: row.kikkyo, already: true }, 200, cookies);
    };

    if (cookie && cookie.d === day) {
      const row = await db
        .prepare("SELECT slug, kikkyo FROM draws WHERE slug = ?")
        .bind(cookie.s)
        .first<{ slug: string; kikkyo: Kikkyo }>();
      if (row) return sameAsBefore(row);
      // Row missing (e.g. local DB was reset): fall through and draw again
    }
    const today = await findToday();
    if (today) return sameAsBefore(today);

    // 4. 六曜 of today
    const taian = isTaian(day);
    const recentIds = recent.map(([id]) => id);

    // 5. 大大吉: small chance on special days, limited site-wide (checked + updated in one batch)
    let kikkyo: Kikkyo = rollNormalKikkyo(day, secureRandom);
    if (rollDaidaikichi(day, secureRandom)) {
      const [, update] = await db.batch([
        db.prepare("INSERT OR IGNORE INTO daily_stats (date) VALUES (?)").bind(day),
        db
          .prepare(
            "UPDATE daily_stats SET daidaikichi_count = daidaikichi_count + 1 WHERE date = ? AND daidaikichi_count < ?",
          )
          .bind(day, DAIDAIKICHI_DAILY_LIMIT),
      ]);
      if (update.meta.changes === 1) kikkyo = "daidaikichi";
    }

    // 6. Tags filter, skip the last 30 days, random pick
    const bundled = selectFortune({ fortunes: FORTUNES, profile, day, kikkyo, recentIds, random: secureRandom, slip: parsed.data.slip });
    if (!bundled) throw new Error(`No fortune found for ${kikkyo}`);
    // Phase E: adopted user lines (owner-approved + in_pool) may appear.
    // 15% chance when a matching one exists; never care/hidden/pending.
    let fortuneId = bundled.id;
    if (secureRandom() < 0.15) {
      try {
        const pool = await db
          .prepare(
            `SELECT id FROM user_fortunes
             WHERE moderation='approved' AND hidden=0 AND care=0 AND in_pool=1 AND level=?
               AND (situations='[]' OR situations LIKE ?)
             ORDER BY RANDOM() LIMIT 1`,
          )
          .bind(kikkyo, `%"${profile.status}"%`)
          .first<{ id: number }>();
        if (pool && !recentIds.includes(`u${pool.id}`)) fortuneId = `u${pool.id}`;
      } catch {
        // pool is optional; bundled fortune still works
      }
    }
    const fortune = { ...bundled, id: fortuneId };

    // 7. Save, count, set cookie. The UNIQUE (user_key, draw_date) index stops
    // a second draw even if two requests arrive at the same time.
    const slug = randomSlug();
    const statements = [
      db
        .prepare(
          `INSERT INTO draws (slug, fortune_id, kikkyo, draw_date, nickname, honorific, status, blur, is_taian, user_key, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          slug,
          fortune.id,
          fortune.kikkyo,
          day,
          profile.nickname,
          profile.honorific,
          profile.status,
          profile.blur ? 1 : 0,
          taian ? 1 : 0,
          userKey,
          Date.now(),
        ),
      db
        .prepare(
          "INSERT INTO daily_stats (date, draws) VALUES (?, 1) ON CONFLICT(date) DO UPDATE SET draws = draws + 1",
        )
        .bind(day),
    ];
    // Privacy policy: results are kept at most 1 year, anonymous ids 90 days.
    // About 1 draw in 50 also cleans up, so no scheduled job is needed.
    if (secureRandom() < 0.02) {
      statements.push(
        db.prepare("DELETE FROM draws WHERE draw_date < ?").bind(addDays(day, -RESULT_KEEP_DAYS)),
        db
          .prepare("UPDATE draws SET user_key = NULL WHERE draw_date < ? AND user_key LIKE 'a:%'")
          .bind(addDays(day, -ANON_KEEP_DAYS)),
      );
    }
    try {
      await db.batch(statements); // one transaction: the counter only moves if the draw was saved
    } catch (err) {
      if (!isUniqueError(err)) throw err;
      const row = await findToday();
      if (!row) throw err;
      return sameAsBefore(row);
    }

    cookies.push(await drawCookie(slug, [...recent, [fortune.id, day]]));
    return json({ ok: true, slug, kikkyo: fortune.kikkyo, already: false }, 200, cookies);
  } catch (err) {
    console.error("draw failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
