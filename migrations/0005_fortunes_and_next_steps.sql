-- Phase 3 / Section 12 schema for fortunes (with kaisetsu) and next_steps cards.
-- Bundled JSON remains active until Phase 2 D1 content migration.
CREATE TABLE IF NOT EXISTS fortunes (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,                      -- JSON string[]
  kikkyo TEXT NOT NULL,                    -- daidaikichi / daikichi / daikyo
  kaisetsu TEXT NOT NULL DEFAULT '[]',     -- JSON string[] (2-4 lines)
  kaisetsu_by_status TEXT NOT NULL DEFAULT '{}', -- JSON Record<StatusGroup, string>
  action_tip TEXT NOT NULL,
  lucky_color TEXT NOT NULL,
  lucky_time TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '{}',         -- JSON tags object
  season_start TEXT,                       -- "MM-DD"
  season_end TEXT,                         -- "MM-DD"
  author_id TEXT NOT NULL DEFAULT 'admin',
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS next_steps (
  id TEXT PRIMARY KEY,
  status_group TEXT NOT NULL,              -- kataomoi / henshin-machi / koukaichu / fukuen / general
  text TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_next_steps_group ON next_steps(status_group);

