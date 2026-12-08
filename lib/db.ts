// Access to Cloudflare D1 (binding "DB" in cloudflare.config.ts).
// D1 is only reachable from server code, never from the browser.

import { env } from "cloudflare:workers";

// Same SQL as migrations/*.sql.
// Running it once per Worker start means no manual setup is needed,
// locally or on Cloudflare. "IF NOT EXISTS" makes it safe to repeat.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS daily_stats (
    date TEXT PRIMARY KEY,
    draws INTEGER NOT NULL DEFAULT 0,
    daidaikichi_count INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS draws (
    slug TEXT PRIMARY KEY,
    fortune_id TEXT NOT NULL,
    kikkyo TEXT NOT NULL,
    draw_date TEXT NOT NULL,
    nickname TEXT NOT NULL DEFAULT '',
    honorific TEXT NOT NULL DEFAULT 'secret',
    status TEXT NOT NULL DEFAULT 'secret',
    blur INTEGER NOT NULL DEFAULT 0,
    is_taian INTEGER NOT NULL DEFAULT 0,
    reaction TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_draws_date ON draws(draw_date)`,
  `CREATE TABLE IF NOT EXISTS backups (
    code TEXT PRIMARY KEY,
    entries TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_backups_expires ON backups(expires_at)`,
  `CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_contacts_created ON contacts(created_at)`,
  `CREATE TABLE IF NOT EXISTS fortunes (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    kikkyo TEXT NOT NULL,
    kaisetsu TEXT NOT NULL DEFAULT '[]',
    kaisetsu_by_status TEXT NOT NULL DEFAULT '{}',
    action_tip TEXT NOT NULL,
    lucky_color TEXT NOT NULL,
    lucky_time TEXT NOT NULL,
    tags TEXT NOT NULL DEFAULT '{}',
    season_start TEXT,
    season_end TEXT,
    author_id TEXT NOT NULL DEFAULT 'admin',
    is_active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS next_steps (
    id TEXT PRIMARY KEY,
    status_group TEXT NOT NULL,
    text TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_next_steps_group ON next_steps(status_group)`,
];

let schemaReady: Promise<unknown> | null = null;

export async function getDb(): Promise<D1Database> {
  const db = env.DB;
  if (!schemaReady) {
    schemaReady = db.batch(SCHEMA.map((sql) => db.prepare(sql))).catch((err: unknown) => {
      schemaReady = null; // try again on the next request
      throw err;
    });
  }
  await schemaReady;
  return db;
}
