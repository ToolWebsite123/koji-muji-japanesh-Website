-- Group D item 4 (owner-approved Phase 7): みんなの恋ことば,
-- user-submitted fortune messages. Nothing is public before the owner
-- approves it in /admin (moderation pending -> approved / rejected).
-- Approved messages get their own page /kotoba/u<id>; they do NOT enter
-- the draw pool. Mirrored in lib/db.ts SCHEMA (keep both in sync).

CREATE TABLE IF NOT EXISTS user_fortunes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,                    -- 5-60 graphemes total, up to 3 lines, plain text
  body_hash TEXT NOT NULL,               -- normalized duplicate hash (lib/user-fortune.ts)
  nickname TEXT NOT NULL DEFAULT '',     -- optional, max 16 graphemes, '' = ひみつ
  level TEXT NOT NULL,                   -- one of the 7 kikkyo levels (lib/kikkyo.ts)
  situations TEXT NOT NULL DEFAULT '[]', -- JSON array of love-status ids, [] = every situation
  audience TEXT NOT NULL DEFAULT 'everyone', -- who it suits: everyone / female / male / other
  guarantee_flag INTEGER NOT NULL DEFAULT 0,    -- 1 = guarantee-like wording, owner reads carefully
  moderation TEXT NOT NULL DEFAULT 'pending',   -- pending / approved / rejected
  hidden INTEGER NOT NULL DEFAULT 0,     -- 1 = not shown (3 reports, or owner hid it)
  care INTEGER NOT NULL DEFAULT 0,       -- 1 = serious distress: never public, approve refused
  reports INTEGER NOT NULL DEFAULT 0,
  device_key TEXT NOT NULL,              -- anonymous kk_uid, cleared after 90 days
  ip_hash TEXT,                          -- truncated SHA-256 of IP only, never raw/shown, cleared after 30 days
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_user_fortunes_public ON user_fortunes(moderation, hidden, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_fortunes_device ON user_fortunes(device_key, created_at);
CREATE INDEX IF NOT EXISTS idx_user_fortunes_hash ON user_fortunes(body_hash);
