// Shared indexing rule for the two public boards (/post, /voice).
//
// A board with zero public (approved, visible) items is thin content:
// its page metadata is noindex,follow AND it stays out of sitemap.xml.
// As soon as one approved item exists, both flip together — the page
// metadata (app/post, app/voice) and the sitemap (app/sitemap.xml)
// read the counts from here, so they can never disagree.

export type BoardPublicCounts = { post: number; voice: number };

export const boardIndexable = (publicCount: number): boolean => publicCount > 0;

// Drop /post and /voice from a page list while their board is empty.
export function filterBoardPages<T extends { path: string }>(
  pages: readonly T[],
  counts: BoardPublicCounts,
): T[] {
  return pages.filter((p) => {
    if (p.path === "/post") return boardIndexable(counts.post);
    if (p.path === "/voice") return boardIndexable(counts.voice);
    return true;
  });
}

async function countPublic(sql: string): Promise<number> {
  try {
    // Dynamic import: lib/db.ts pulls in cloudflare:workers, which the
    // unit tests (plain Node) cannot load; the pure rule above stays
    // importable there.
    const { getDb } = await import("./db");
    const db = await getDb();
    const row = await db.prepare(sql).first<{ c: number }>();
    return row?.c ?? 0;
  } catch {
    return 0;
  }
}

// The exact "public" definition each board page shows: approved and not
// hidden (posts also exclude care-flagged rows, which are never public).
export async function getBoardPublicCounts(): Promise<BoardPublicCounts> {
  const [post, voice] = await Promise.all([
    countPublic("SELECT COUNT(*) AS c FROM posts WHERE moderation = 'approved' AND hidden = 0 AND care = 0"),
    countPublic("SELECT COUNT(*) AS c FROM voices WHERE moderation = 'approved' AND hidden = 0"),
  ]);
  return { post, voice };
}
