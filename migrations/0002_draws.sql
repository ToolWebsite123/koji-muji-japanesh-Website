-- Every fortune drawn (PRD Section 12 `draws`, Phase 1 subset).
-- No user ID or IP is stored. Rows older than 90 days will be cleaned up (Phase 2).
CREATE TABLE IF NOT EXISTS draws (
  slug TEXT PRIMARY KEY,                     -- random id used in /result/[slug]
  fortune_id TEXT NOT NULL,
  kikkyo TEXT NOT NULL,                      -- daidaikichi / daikichi / daikyo
  draw_date TEXT NOT NULL,                   -- JST fortune day "YYYY-MM-DD"
  nickname TEXT NOT NULL DEFAULT '',         -- '' = ひみつ
  honorific TEXT NOT NULL DEFAULT 'secret',
  status TEXT NOT NULL DEFAULT 'secret',
  blur INTEGER NOT NULL DEFAULT 0,
  is_taian INTEGER NOT NULL DEFAULT 0,
  reaction TEXT,                             -- F5: 'hit' / 'miss'
  created_at INTEGER NOT NULL                -- Unix ms
);
CREATE INDEX IF NOT EXISTS idx_draws_date ON draws(draw_date);
