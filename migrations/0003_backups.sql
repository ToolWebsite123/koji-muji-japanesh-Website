-- History backup codes (PRD F7). A code restores a device's history on another device.
-- Holds only result ids, dates, 吉凶 and fortune ids: no nickname, no user ID, no IP.
-- Codes expire after 30 days; expired rows are deleted when new codes are made.
CREATE TABLE IF NOT EXISTS backups (
  code TEXT PRIMARY KEY,                     -- 8 characters, e.g. "K7M2P9QX"
  entries TEXT NOT NULL,                     -- JSON [{s, d, k, f, t}]
  created_at INTEGER NOT NULL,               -- Unix ms
  expires_at INTEGER NOT NULL                -- Unix ms
);
CREATE INDEX IF NOT EXISTS idx_backups_expires ON backups(expires_at);
