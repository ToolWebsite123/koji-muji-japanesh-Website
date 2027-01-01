CREATE TABLE IF NOT EXISTS ema_wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  moderation TEXT NOT NULL DEFAULT 'pending',
  hidden INTEGER NOT NULL DEFAULT 0,
  care INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_ema_public ON ema_wishes(moderation, hidden, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ema_device ON ema_wishes(device_key, created_at);
-- user fortunes adopted into draw pool only when owner flags them
ALTER TABLE user_fortunes ADD COLUMN in_pool INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  hour INTEGER NOT NULL DEFAULT 7,
  created_at INTEGER NOT NULL
);
