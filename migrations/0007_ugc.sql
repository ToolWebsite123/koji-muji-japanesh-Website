-- Steps 2–4: みんなの声ボード (voices), みんなの恋の声 (posts), likes and reports.
-- No accounts: device_key is the anonymous signed device id (kk_uid).
-- moderation: pending → approved / rejected (only the owner decides, in /admin)
-- hidden: 1 = not shown (3 reports, or hidden by the owner)

CREATE TABLE IF NOT EXISTS voices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,          -- feature / design / words / trouble
  title TEXT NOT NULL,             -- max 30 chars
  body TEXT NOT NULL,              -- max 200 chars
  nickname TEXT NOT NULL DEFAULT '',
  moderation TEXT NOT NULL DEFAULT 'pending',
  stage TEXT NOT NULL DEFAULT 'open', -- open 受付中 / considering 検討中 / building 開発中 / done 完成
  reply TEXT NOT NULL DEFAULT '',  -- short reply from the owner
  likes INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_voices_public ON voices(moderation, hidden, created_at);
CREATE INDEX IF NOT EXISTS idx_voices_device ON voices(device_key, created_at);

CREATE TABLE IF NOT EXISTS voice_likes (
  voice_id INTEGER NOT NULL,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (voice_id, device_key)
);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,              -- max 200 chars
  nickname TEXT NOT NULL DEFAULT '',
  moderation TEXT NOT NULL DEFAULT 'pending',
  reply TEXT NOT NULL DEFAULT '',
  likes INTEGER NOT NULL DEFAULT 0, -- 「わかる」
  reports INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,
  care INTEGER NOT NULL DEFAULT 0,  -- 1 = words of serious distress: never shown publicly
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_posts_public ON posts(moderation, hidden, created_at);
CREATE INDEX IF NOT EXISTS idx_posts_device ON posts(device_key, created_at);

CREATE TABLE IF NOT EXISTS post_likes (
  post_id INTEGER NOT NULL,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, device_key)
);

-- One report per device per item
CREATE TABLE IF NOT EXISTS reports (
  kind TEXT NOT NULL,              -- voice / post
  item_id INTEGER NOT NULL,
  device_key TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  PRIMARY KEY (kind, item_id, device_key)
);
