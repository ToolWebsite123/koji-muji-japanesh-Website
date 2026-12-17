-- ふたりみくじ 24-hour share links (lib/pair.ts).
-- Only the SHA-256 hash of the random token is stored; the link itself
-- cannot be rebuilt from the database. Rows expire after 24 hours and are
-- deleted when a new link is created.
CREATE TABLE IF NOT EXISTS pair_links (
  token_hash TEXT PRIMARY KEY,
  draw_slug TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pair_links_expires ON pair_links(expires_at);
