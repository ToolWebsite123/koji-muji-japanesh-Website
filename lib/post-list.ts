// Public 恋の声 list for /post: one page of approved posts, cached for 60 s.
//
// Why: /post was the slowest page — it read up to 100 posts from D1 and
// rendered them all on every visit. Now it shows POST_PAGE_SIZE at a time and
// the public page (approved posts only, never anything personal) is kept in
// the Cloudflare Cache API for a minute, so most visits skip D1 entirely.
// That is inside the free plan: the Cache API costs nothing.
//
// A post the owner has just approved can take up to 60 s to appear for other
// visitors (accepted). The writer's own pending post is never cached — it is
// read fresh on every visit — so submitting still feels instant. Moderation
// (approve / hide / delete / reply), a 「わかる」 like, and a report that
// auto-hides a post all purge the cache at once on the isolate that handled
// them; other isolates follow within the same 60 s.
//
// Cache key: https://cache.koikoto.invalid/post-list/v{version}/{sort}/{page}
// The host is never fetched; it only names the entry. Purging bumps the
// version (old keys become unreachable and expire by TTL) and deletes the
// keys this isolate knows about. Where the Cache API is unavailable (unit
// tests, some local setups) an in-memory map with the same TTL is used.

export const POST_PAGE_SIZE = 20;
export const POST_LIST_TTL_MS = 60_000;
const MAX_PAGE = 500;

export type PostSort = "new" | "popular";

// Only the columns the public list shows. device_key and friends never leave D1.
export type PublicPost = {
  id: number;
  body: string;
  nickname: string;
  reply: string;
  likes: number;
  created_at: number;
};

export type PostPageData = { posts: PublicPost[]; hasNext: boolean };

export function parsePostSort(raw: unknown): PostSort {
  return raw === "popular" ? "popular" : "new";
}

// ?page= from the URL: a whole number from 1 up, anything else is page 1
export function parsePostPage(raw: unknown): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, MAX_PAGE);
}

export function postListCacheKey(sort: PostSort, page: number, version: number): string {
  return `https://cache.koikoto.invalid/post-list/v${version}/${sort}/${page}`;
}

// Split rows fetched with LIMIT pageSize + 1 into the page and a hasNext flag
export function toPostPageData(rows: PublicPost[], pageSize = POST_PAGE_SIZE): PostPageData {
  return { posts: rows.slice(0, pageSize), hasNext: rows.length > pageSize };
}

export type PostListStore = {
  get(key: string): Promise<PostPageData | null>;
  set(key: string, data: PostPageData): Promise<void>;
  delete(key: string): Promise<void>;
};

// In-memory fallback with the same 60 s TTL (also what unit tests drive)
export function memoryPostListStore(now: () => number = Date.now): PostListStore {
  const map = new Map<string, { at: number; data: PostPageData }>();
  return {
    async get(key) {
      const hit = map.get(key);
      if (!hit) return null;
      if (now() - hit.at >= POST_LIST_TTL_MS) {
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
function cacheApiPostListStore(): PostListStore | null {
  // caches.default is the Workers Cache API (not in the DOM lib types)
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  if (!cache) return null;
  return {
    async get(key) {
      try {
        const hit = await cache.match(key);
        if (!hit) return null;
        return (await hit.json()) as PostPageData;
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
              "Cache-Control": `public, max-age=${POST_LIST_TTL_MS / 1000}`,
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
let defaultStore: PostListStore | null = null;

function store(): PostListStore {
  if (!defaultStore) defaultStore = cacheApiPostListStore() ?? memoryPostListStore();
  return defaultStore;
}

// One public page, from the 60 s cache when possible.
// fetchRows reads POST_PAGE_SIZE + 1 rows from D1 (the +1 decides hasNext).
export async function getPublicPostPage(
  sort: PostSort,
  page: number,
  fetchRows: () => Promise<PublicPost[]>,
  injectedStore?: PostListStore,
): Promise<PostPageData> {
  const s = injectedStore ?? store();
  const key = postListCacheKey(sort, page, version);
  const cached = await s.get(key);
  if (cached) return cached;
  const data = toPostPageData(await fetchRows());
  if (knownKeys.size > 200) knownKeys.clear();
  knownKeys.add(key);
  await s.set(key, data);
  return data;
}

// Purge after moderation / like / auto-hide. The version bump is synchronous,
// so the very next /post on this isolate reads fresh data; deletes are
// best-effort cleanup of the orphaned entries.
export function invalidatePostListCache(injectedStore?: PostListStore): void {
  version += 1;
  const s = injectedStore ?? store();
  const keys = [...knownKeys];
  knownKeys.clear();
  for (const key of keys) void s.delete(key);
}
