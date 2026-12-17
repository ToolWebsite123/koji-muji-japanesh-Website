-- Anonymous aggregate reactions per fortune message (lib/reactions.ts).
-- Totals only: no nickname, no device key, no text. Counts start at 0;
-- the backfill below only carries over reactions already saved on draws.
CREATE TABLE IF NOT EXISTS fortune_reactions (
  fortune_id TEXT PRIMARY KEY,
  hit_count INTEGER NOT NULL DEFAULT 0,
  miss_count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_draws_fortune_reaction ON draws(fortune_id, reaction);
INSERT OR IGNORE INTO fortune_reactions (fortune_id, hit_count, miss_count)
SELECT fortune_id,
       SUM(CASE WHEN reaction = 'hit' THEN 1 ELSE 0 END),
       SUM(CASE WHEN reaction = 'miss' THEN 1 ELSE 0 END)
FROM draws
WHERE reaction IN ('hit', 'miss')
GROUP BY fortune_id;
