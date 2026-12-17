-- Per-IP rate limits for draw/backup/restore/reaction (lib/rate-limit.ts).
-- key = bucket + truncated SHA-256 of the IP (the IP itself is never stored).
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);
