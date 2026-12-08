-- Messages from the お問い合わせ form (PRD F8).
-- No IP or user ID is stored. Delete within 1 year after replying (privacy policy).
CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,                        -- usage / bug / delete / other
  name TEXT NOT NULL DEFAULT '',             -- optional nickname
  email TEXT NOT NULL DEFAULT '',            -- optional, only for replies
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',        -- new / done
  created_at INTEGER NOT NULL                -- Unix ms
);
CREATE INDEX IF NOT EXISTS idx_contacts_created ON contacts(created_at);
