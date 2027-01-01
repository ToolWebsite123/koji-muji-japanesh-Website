// Server helpers shared by the みんなの声 / 恋の声 APIs.

import { env } from "cloudflare:workers";
import { getDb } from "./db";
import { invalidatePostListCache } from "./post-list";
import { invalidateVoiceListCache } from "./voice-list";
import { checkRateLimit, rateLimitedResponse } from "./rate-limit";
import { retentionCleanupSql } from "./retention";
import { anonKeyCookie, newAnonKey, readAnonKey } from "./user-key";

export function json(body: unknown, status = 200, setCookie?: string | null): Response {
  const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
  if (setCookie) headers.append("Set-Cookie", setCookie);
  return new Response(JSON.stringify(body), { status, headers });
}

// Posting, likes and reports must come from our own pages (blocks other sites)
export function sameOrigin(request: Request): boolean {
  return request.headers.get("Origin") === new URL(request.url).origin;
}

// The anonymous device key (kk_uid). Creates one if this device has none yet.
export async function deviceKey(request: Request): Promise<{ key: string; setCookie: string | null } | null> {
  const secret = env.COOKIE_SECRET;
  if (!secret) return null;
  const found = await readAnonKey(request.headers.get("Cookie"), secret);
  if (found) return { key: found, setCookie: null };
  const key = newAnonKey();
  const secure = new URL(request.url).protocol === "https:";
  return { key, setCookie: await anonKeyCookie(key, secret, secure) };
}

// Public ideas for the "similar ideas" hint. Called while people type, so the list is
// kept in memory for a minute (free plan: D1 5M rows read/day) instead of reading up to
// 500 rows every time. Cleared when the owner changes a voice in /admin.
type SimilarRow = { id: number; title: string; body: string; likes: number; stage: string };
const SIMILAR_CACHE_MS = 60_000;
let similarCache: { at: number; rows: SimilarRow[] } | null = null;

export async function publicVoicesForSimilar(): Promise<SimilarRow[]> {
  if (similarCache && Date.now() - similarCache.at < SIMILAR_CACHE_MS) return similarCache.rows;
  const db = await getDb();
  const { results } = await db
    .prepare(
      "SELECT id, title, body, likes, stage FROM voices WHERE moderation = 'approved' AND hidden = 0 ORDER BY likes DESC, created_at DESC LIMIT 500",
    )
    .all<SimilarRow>();
  similarCache = { at: Date.now(), rows: results };
  return results;
}

export function clearSimilarCache(): void {
  similarCache = null;
}

// About 1 write in 50 also cleans up expired rows (see
// lib/retention.ts: UGC + ema + contacts + push, per the privacy
// policy). Never blocks the write that triggered it.
export async function maybeCleanupUgc(db: D1Database, now: number, random = Math.random): Promise<void> {
  if (random() >= 0.02) return;
  try {
    await db.batch(retentionCleanupSql(now).map(({ sql, binds }) => db.prepare(sql).bind(...binds)));
  } catch (err) {
    console.error("retention cleanup failed", err);
  }
}

// Like / undo-like for one device (「わたしも欲しい」 on voices, 「わかる」 on posts)
const LIKE_TABLES = {
  voice: { items: "voices", likes: "voice_likes", col: "voice_id", extra: "" },
  post: { items: "posts", likes: "post_likes", col: "post_id", extra: " AND care = 0" },
} as const;

export async function toggleLike(request: Request, kind: "voice" | "post"): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  let id: unknown;
  try {
    id = ((await request.json()) as { id?: unknown }).id;
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) return json({ ok: false, error: "bad_request" }, 400);
  const device = await deviceKey(request);
  if (!device) return json({ ok: false, error: "server" }, 500);
  const t = LIKE_TABLES[kind];

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "like", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec, device.setCookie);
    const item = await db
      .prepare(`SELECT id FROM ${t.items} WHERE id = ? AND moderation = 'approved' AND hidden = 0${t.extra}`)
      .bind(id)
      .first();
    if (!item) return json({ ok: false, error: "not_found" }, 404, device.setCookie);
    const added = await db
      .prepare(`INSERT OR IGNORE INTO ${t.likes} (${t.col}, device_key, created_at) VALUES (?, ?, ?)`)
      .bind(id, device.key, Date.now())
      .run();
    const liked = added.meta.changes === 1;
    if (!liked) await db.prepare(`DELETE FROM ${t.likes} WHERE ${t.col} = ? AND device_key = ?`).bind(id, device.key).run();
    const row = await db
      .prepare(`UPDATE ${t.items} SET likes = (SELECT COUNT(*) FROM ${t.likes} WHERE ${t.col} = ?) WHERE id = ? RETURNING likes`)
      .bind(id, id)
      .first<{ likes: number }>();
    // The public /post and /voice lists are cached for 60 s; a fresh like
    // count (and the popular order) should not wait for it
    if (kind === "post") invalidatePostListCache();
    if (kind === "voice") invalidateVoiceListCache();
    return json({ ok: true, liked, likes: row?.likes ?? 0 }, 200, device.setCookie);
  } catch (err) {
    console.error(`${kind} like failed`, err);
    return json({ ok: false, error: "server" }, 500);
  }
}
