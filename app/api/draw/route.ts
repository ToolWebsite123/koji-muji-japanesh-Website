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
import { normalizeProfile } from "@/lib/profile";
import { addDays, fortuneDay } from "@/lib/time";

// Privacy policy (/privacy): results are deleted after 1 year
const RESULT_KEEP_DAYS = 365;

// 1. Input shape check (zod). Unknown option values become "ひみつ" later.
const DrawInput = z.object({
  nickname: z.string().check(z.maxLength(64)),
  honorific: z.string().check(z.maxLength(32)),
  gender: z.string().check(z.maxLength(32)),
  targetGender: z.string().check(z.maxLength(32)),
  lifeStage: z.string().check(z.maxLength(32)),
  relation: z.string().check(z.maxLength(32)),
  status: z.string().check(z.maxLength(32)),
  blur: z.boolean(),
});

export type DrawResponse =
  | { ok: true; slug: string; kikkyo: Kikkyo; already: boolean }
  | { ok: false; error: "bad_request" | "nickname" | "server"; code?: string };

function json(body: DrawResponse, status = 200, setCookie?: string): Response {
  const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
  if (setCookie) headers.append("Set-Cookie", setCookie);
  return new Response(JSON.stringify(body), { status, headers });
}

export async function POST(request: Request): Promise<Response> {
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
    const day = fortuneDay(); // resets at 04:00 JST

    // 2–3. Already drew today? Return the same result.
    const cookie = await verifyCookie(readCookie(request.headers.get("Cookie"), DRAW_COOKIE), secret);
    if (cookie && cookie.d === day) {
      const row = await db
        .prepare("SELECT kikkyo FROM draws WHERE slug = ?")
        .bind(cookie.s)
        .first<{ kikkyo: Kikkyo }>();
      if (row) return json({ ok: true, slug: cookie.s, kikkyo: row.kikkyo, already: true });
      // Row missing (e.g. local DB was reset): fall through and draw again
    }

    // 4. 六曜 of today
    const taian = isTaian(day);
    const recent = pruneRecent(cookie?.r ?? [], day);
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
    const fortune = selectFortune({ fortunes: FORTUNES, profile, day, kikkyo, recentIds, random: secureRandom });
    if (!fortune) throw new Error(`No fortune found for ${kikkyo}`);

    // 7. Save, count, set cookie
    const slug = randomSlug();
    const statements = [
      db
        .prepare(
          `INSERT INTO draws (slug, fortune_id, kikkyo, draw_date, nickname, honorific, status, blur, is_taian, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
          Date.now(),
        ),
      db
        .prepare(
          "INSERT INTO daily_stats (date, draws) VALUES (?, 1) ON CONFLICT(date) DO UPDATE SET draws = draws + 1",
        )
        .bind(day),
    ];
    // Privacy policy: results are kept at most 1 year. About 1 draw in 50 also
    // deletes expired rows, so no scheduled job is needed (uses idx_draws_date).
    if (secureRandom() < 0.02) {
      statements.push(db.prepare("DELETE FROM draws WHERE draw_date < ?").bind(addDays(day, -RESULT_KEEP_DAYS)));
    }
    await db.batch(statements);

    const value = await signCookie({ d: day, s: slug, r: [...recent, [fortune.id, day]] }, secret);
    const setCookie = serializeCookie(DRAW_COOKIE, value, {
      maxAge: DRAW_COOKIE_MAX_AGE,
      secure: new URL(request.url).protocol === "https:",
    });
    return json({ ok: true, slug, kikkyo: fortune.kikkyo, already: false }, 200, setCookie);
  } catch (err) {
    console.error("draw failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
