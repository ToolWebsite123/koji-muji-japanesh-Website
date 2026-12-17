// Anonymous aggregate reactions per fortune message (刺さった / ピンとこない).
//
// Only totals are kept in fortune_reactions — no nickname, no device key, no
// text. A reaction can only come from the person who drew that fortune
// (signed draw cookie / user key, checked in /api/reaction), one draw per
// device per day, and changing your mind moves the total instead of adding
// to it, so the same device cannot inflate the count by tapping again.
// Counts start at 0 and are never seeded: what is shown is what was pressed.

export type ReactionValue = "hit" | "miss";
export type ReactionCounts = { hit: number; miss: number };

// How the totals move when a reaction changes (pure, unit-tested).
export function reactionDelta(
  prev: ReactionValue | null,
  next: ReactionValue,
): { hit: number; miss: number } {
  if (prev === next) return { hit: 0, miss: 0 };
  return {
    hit: (next === "hit" ? 1 : 0) - (prev === "hit" ? 1 : 0),
    miss: (next === "miss" ? 1 : 0) - (prev === "miss" ? 1 : 0),
  };
}

export async function getReactionCounts(db: D1Database, fortuneId: string): Promise<ReactionCounts> {
  const row = await db
    .prepare("SELECT hit_count, miss_count FROM fortune_reactions WHERE fortune_id = ?")
    .bind(fortuneId)
    .first<{ hit_count: number; miss_count: number }>();
  return { hit: row?.hit_count ?? 0, miss: row?.miss_count ?? 0 };
}

// Save the owner's reaction on their draw and move the aggregate in the
// same batch, then return the fresh totals.
export async function applyReaction(
  db: D1Database,
  slug: string,
  fortuneId: string,
  prev: ReactionValue | null,
  next: ReactionValue,
): Promise<ReactionCounts> {
  const delta = reactionDelta(prev, next);
  if (delta.hit !== 0 || delta.miss !== 0) {
    await db.batch([
      db.prepare("UPDATE draws SET reaction = ? WHERE slug = ?").bind(next, slug),
      db
        .prepare(
          `INSERT INTO fortune_reactions (fortune_id, hit_count, miss_count)
           VALUES (?, MAX(0, ?), MAX(0, ?))
           ON CONFLICT(fortune_id) DO UPDATE SET
             hit_count = MAX(0, hit_count + ?),
             miss_count = MAX(0, miss_count + ?)`,
        )
        .bind(fortuneId, delta.hit, delta.miss, delta.hit, delta.miss),
    ]);
  }
  return getReactionCounts(db, fortuneId);
}
