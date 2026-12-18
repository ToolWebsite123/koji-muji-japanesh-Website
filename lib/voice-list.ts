// Public みんなの声 list for /voice: one page of approved voices plus the
// 「みんなの声で生まれた機能」 strip, cached for 60 s.
//
// Same fix as /post (lib/post-list.ts): /voice ran four D1 queries and
// rendered up to 100 voices on every visit, which made it the slowest page
// (~1.5 s live). Now it shows VOICE_PAGE_SIZE at a time and the public data
// (approved voices only, never anything personal) is kept in the Cloudflare
// Cache API for a minute, so most visits skip D1 entirely. Free plan: the
// Cache API costs nothing.
//
// A voice the owner has just approved can take up to 60 s to appear for
// other visitors (accepted). The sender's own pending voices and their
// 「わたしも欲しい」 marks are never cached — they are read fresh on every
// visit — so submitting still feels instant. Moderation (approve / hide /
// delete / stage / reply), a 「わたしも欲しい」 like, and a report that
// auto-hides a voice all purge the cache at once on the isolate that
// handled them; other isolates follow within the same 60 s.
//
// Cache key: https://cache.koikoto.invalid/voice-list/v{version}/{sort}/{cat}/{page}
// The host is never fetched; it only names the entry. Purging bumps the
// version (old keys become unreachable and expire by TTL) and deletes the
// keys this isolate knows about. Where the Cache API is unavailable (unit
// tests, some local setups) an in-memory map with the same TTL is used.

export const VOICE_PAGE_SIZE = 20;
export const VOICE_LIST_TTL_MS = 60_000;
const MAX_PAGE = 500;

export type VoiceSort = "popular" | "new";

// Only the columns the public list shows. device_key and friends never leave D1.
export type PublicVoice = {
  id: number;
  category: string;
  title: string;
  body: string;
  nickname: string;
  stage: string;
  reply: string;
  likes: number;
  created_at: number;
};

export type BornVoice = { id: number; title: string; reply: string; likes: number };

export type VoicePageData = { voices: PublicVoice[]; hasNext: boolean; born: BornVoice[] };

export function parseVoiceSort(raw: unknown): VoiceSort {
  return raw === "new" ? "new" : "popular";
}

// ?page= from the URL: a whole number from 1 up, anything else is page 1
export function parseVoicePage(raw: unknown): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, MAX_PAGE);
}

export function voiceListCacheKey(sort: VoiceSort, cat: string | null, page: number, version: number): string {
  return `https://cache.koikoto.invalid/voice-list/v${version}/${sort}/${cat ?? "all"}/${page}`;
}

// Split rows fetched with LIMIT pageSize + 1 into the page and a hasNext flag
export function toVoicePageData(rows: PublicVoice[], born: BornVoice[], pageSize = VOICE_PAGE_SIZE): VoicePageData {
  return { voices: rows.slice(0, pageSize), hasNext: rows.length > pageSize, born };
}

export type VoiceListStore = {
  get(key: string): Promise<VoicePageData | null>;
  set(key: string, data: VoicePageData): Promise<void>;
  delete(key: string): Promise<void>;
};

// In-memory fallback with the same 60 s TTL (also what unit tests drive)
export function memoryVoiceListStore(now: () => number = Date.now): VoiceListStore {
  const map = new Map<string, { at: number; data: VoicePageData }>();
  return {
    async get(key) {
      const hit = map.get(key);
      if (!hit) return null;
      if (now() - hit.at >= VOICE_LIST_TTL_MS) {
        map.delete(key);
        return null;
      }
      return hit.data;
    },
    async set(key, data) {
      map.set(key, { at: now(), data });
    },
    async delete(key) {
      map.delete(key);
    },
  };
}

// Cloudflare Cache API store. Every call is best-effort: a cache failure must
// never break the page, it only means D1 is read this time.
function cacheApiVoiceListStore(): VoiceListStore | null {
  // caches.default is the Workers Cache API (not in the DOM lib types)
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  if (!cache) return null;
  return {
    async get(key) {
      try {
        const hit = await cache.match(key);
        if (!hit) return null;
        return (await hit.json()) as VoicePageData;
      } catch {
        return null;
      }
    },
    async set(key, data) {
      try {
        await cache.put(
          key,
          new Response(JSON.stringify(data), {
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": `public, max-age=${VOICE_LIST_TTL_MS / 1000}`,
            },
          }),
        );
      } catch {
        // Best effort only
      }
    },
    async delete(key) {
      try {
        await cache.delete(key);
      } catch {
        // Best effort only; the version bump already orphaned the key
      }
    },
  };
}

let version = 1;
const knownKeys = new Set<string>();
let defaultStore: VoiceListStore | null = null;

function store(): VoiceListStore {
  if (!defaultStore) defaultStore = cacheApiVoiceListStore() ?? memoryVoiceListStore();
  return defaultStore;
}

// One public page, from the 60 s cache when possible.
// fetchData reads VOICE_PAGE_SIZE + 1 rows plus the born strip from D1
// (the +1 decides hasNext). It runs only on a cache miss, so a hit never
// touches D1 at all.
export async function getPublicVoicePage(
  sort: VoiceSort,
  cat: string | null,
  page: number,
  fetchData: () => Promise<{ rows: PublicVoice[]; born: BornVoice[] }>,
  injectedStore?: VoiceListStore,
): Promise<VoicePageData> {
  const s = injectedStore ?? store();
  const key = voiceListCacheKey(sort, cat, page, version);
  const cached = await s.get(key);
  if (cached) return cached;
  const { rows, born } = await fetchData();
  const data = toVoicePageData(rows, born);
  if (knownKeys.size > 200) knownKeys.clear();
  knownKeys.add(key);
  await s.set(key, data);
  return data;
}

// Purge after moderation / like / auto-hide. The version bump is synchronous,
// so the very next /voice on this isolate reads fresh data; deletes are
// best-effort cleanup of the orphaned entries.
export function invalidateVoiceListCache(injectedStore?: VoiceListStore): void {
  version += 1;
  const s = injectedStore ?? store();
  const keys = [...knownKeys];
  knownKeys.clear();
  for (const key of keys) void s.delete(key);
}
