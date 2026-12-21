// Approved みんなの恋ことば reads: the /kotoba list section, each
// /kotoba/u<id> page, and the sitemap entries.
//
// Approved messages change without a redeploy, so they cannot be
// force-static like the 427 bundled pages. Instead every read goes
// through a 60 s cache (the same shape as lib/post-list.ts: Cloudflare
// Cache API where available, in-memory fallback), so most visits skip
// D1 and no per-request heavy work happens. Moderation (approve / hide /
// delete / report auto-hide) purges the cache on the isolate that
// handled it; other isolates follow within the same 60 s.

import { getDb } from "./db";
import { isKikkyo } from "./kikkyo";
import {
  isUserFortuneGenderSuit,
  parseUserFortuneSituations,
  type PublicUserFortune,
} from "./user-fortune";

export const USER_FORTUNE_LIST_TTL_MS = 60_000;
export const USER_FORTUNE_LIST_SIZE = 20;

type Row = {
  id: number;
  body: string;
  nickname: string;
  level: string;
  situations: string;
  gender_suit: string;
  created_at: number;
  reviewed_at: number | null;
};

const COLUMNS = "id, body, nickname, level, situations, audience AS gender_suit, created_at, reviewed_at";

function toPublic(r: Row): PublicUserFortune | null {
  if (!isKikkyo(r.level)) return null;
  return {
    id: r.id,
    body: r.body,
    nickname: r.nickname,
    level: r.level,
    situations: parseUserFortuneSituations(r.situations) ?? [],
    genderSuit: isUserFortuneGenderSuit(r.gender_suit) ? r.gender_suit : "everyone",
    createdAt: r.created_at,
    reviewedAt: r.reviewed_at,
  };
}

type CacheEntry = { at: number; value: unknown };
const memory = new Map<string, CacheEntry>();
let version = 1;

function cacheKey(name: string): string {
  return `https://cache.koikoto.invalid/user-fortunes/v${version}/${name}`;
}

async function cached<T>(name: string, load: () => Promise<T>): Promise<T> {
  const key = cacheKey(name);
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < USER_FORTUNE_LIST_TTL_MS) return hit.value as T;
  // Cloudflare Cache API (best effort; absent in unit tests / some local setups)
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  if (cache) {
    try {
      const res = await cache.match(key);
      if (res) {
        const value = (await res.json()) as T;
        memory.set(key, { at: Date.now(), value });
        return value;
      }
    } catch {
      // fall through to D1
    }
  }
  const value = await load();
  if (memory.size > 200) memory.clear();
  memory.set(key, { at: Date.now(), value });
  if (cache) {
    try {
      await cache.put(
        key,
        new Response(JSON.stringify(value), {
          headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${USER_FORTUNE_LIST_TTL_MS / 1000}` },
        }),
      );
    } catch {
      // best effort only
    }
  }
  return value;
}

export function invalidateUserFortuneCache(): void {
  version += 1;
  memory.clear();
}

// Newest approved messages for the /kotoba section (and /api/user-fortune GET)
export async function getApprovedUserFortunes(limit = USER_FORTUNE_LIST_SIZE): Promise<PublicUserFortune[]> {
  return cached(`list/${limit}`, async () => {
    const db = await getDb();
    const { results } = await db
      .prepare(
        `SELECT ${COLUMNS} FROM user_fortunes
         WHERE moderation = 'approved' AND hidden = 0 AND care = 0
         ORDER BY created_at DESC, id DESC LIMIT ?`,
      )
      .bind(limit)
      .all<Row>();
    return results.map(toPublic).filter((x): x is PublicUserFortune => x !== null);
  });
}

// One approved message for /kotoba/u<id>; null = not public (pending,
// rejected, hidden, care, or no such id) and the page is a plain 404.
export async function getApprovedUserFortune(id: number): Promise<PublicUserFortune | null> {
  return cached(`item/${id}`, async () => {
    const db = await getDb();
    const row = await db
      .prepare(
        `SELECT ${COLUMNS} FROM user_fortunes
         WHERE id = ? AND moderation = 'approved' AND hidden = 0 AND care = 0`,
      )
      .bind(id)
      .first<Row>();
    return row ? toPublic(row) : null;
  });
}

// Approved ids + last-modified dates for sitemap.xml (capped; newest first)
export async function getApprovedUserFortuneSitemap(): Promise<{ id: number; lastModified: string }[]> {
  return cached("sitemap", async () => {
    const db = await getDb();
    const { results } = await db
      .prepare(
        `SELECT id, created_at, reviewed_at FROM user_fortunes
         WHERE moderation = 'approved' AND hidden = 0 AND care = 0
         ORDER BY created_at DESC, id DESC LIMIT 5000`,
      )
      .all<{ id: number; created_at: number; reviewed_at: number | null }>();
    return results.map((r) => ({
      id: r.id,
      lastModified: new Date(r.reviewed_at ?? r.created_at).toISOString().slice(0, 10),
    }));
  });
}
