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
  // 0007: voices, posts, likes, reports
  `CREATE TABLE IF NOT EXISTS voices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  moderation TEXT NOT NULL DEFAULT 'pending',
  stage TEXT NOT NULL DEFAULT 'open',
  reply TEXT NOT NULL DEFAULT '',
  likes INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
)`,
  `CREATE INDEX IF NOT EXISTS idx_voices_public ON voices(moderation, hidden, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_voices_device ON voices(device_key, created_at)`,
  `CREATE TABLE IF NOT EXISTS voice_likes (
  voice_id INTEGER NOT NULL,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (voice_id, device_key)
)`,
  `CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  moderation TEXT NOT NULL DEFAULT 'pending',
  reply TEXT NOT NULL DEFAULT '',
  likes INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,
  care INTEGER NOT NULL DEFAULT 0,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
)`,
  `CREATE INDEX IF NOT EXISTS idx_posts_public ON posts(moderation, hidden, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_posts_device ON posts(device_key, created_at)`,
  `CREATE TABLE IF NOT EXISTS post_likes (
  post_id INTEGER NOT NULL,
  device_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, device_key)
)`,
  `CREATE INDEX IF NOT EXISTS idx_voice_likes_device ON voice_likes(device_key)`, // 0008
  `CREATE INDEX IF NOT EXISTS idx_post_likes_device ON post_likes(device_key)`, // 0008
  // 0009: per-IP rate limits (key is a hashed IP, see lib/rate-limit.ts)
  `CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL
)`,
  `CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start)`,
  // 0010: anonymous aggregate reactions per fortune (totals only)
  `CREATE TABLE IF NOT EXISTS fortune_reactions (
  fortune_id TEXT PRIMARY KEY,
  hit_count INTEGER NOT NULL DEFAULT 0,
  miss_count INTEGER NOT NULL DEFAULT 0
)`,
  `CREATE INDEX IF NOT EXISTS idx_draws_fortune_reaction ON draws(fortune_id, reaction)`,
  // 0011: ふたりみくじ 24-hour share links (token hash only, see lib/pair.ts)
  `CREATE TABLE IF NOT EXISTS pair_links (
  token_hash TEXT PRIMARY KEY,
  draw_slug TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
)`,
  `CREATE INDEX IF NOT EXISTS idx_pair_links_expires ON pair_links(expires_at)`,
  // 0012: /voice public list (popular sort, category filter, born strip)
  `CREATE INDEX IF NOT EXISTS idx_voices_popular ON voices(moderation, hidden, likes DESC, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_voices_category ON voices(moderation, hidden, category, likes DESC, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_voices_born ON voices(moderation, hidden, stage, reviewed_at DESC)`,
  // 0013: みんなの恋ことば (user-submitted fortunes, owner approval first)
  `CREATE TABLE IF NOT EXISTS user_fortunes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,
  body_hash TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL,
  situations TEXT NOT NULL DEFAULT '[]',
  audience TEXT NOT NULL DEFAULT 'everyone',
  guarantee_flag INTEGER NOT NULL DEFAULT 0,
  moderation TEXT NOT NULL DEFAULT 'pending',
  hidden INTEGER NOT NULL DEFAULT 0,
  care INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0,
  device_key TEXT NOT NULL,
  ip_hash TEXT,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
)`,
  `CREATE INDEX IF NOT EXISTS idx_user_fortunes_public ON user_fortunes(moderation, hidden, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_user_fortunes_device ON user_fortunes(device_key, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_user_fortunes_hash ON user_fortunes(body_hash)`,
  `CREATE TABLE IF NOT EXISTS ema_wishes (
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
)`,
  `CREATE INDEX IF NOT EXISTS idx_ema_public ON ema_wishes(moderation, hidden, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_ema_device ON ema_wishes(device_key, created_at)`,
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  hour INTEGER NOT NULL DEFAULT 7,
  created_at INTEGER NOT NULL
)`,
  `CREATE TABLE IF NOT EXISTS reports (
  kind TEXT NOT NULL,
  item_id INTEGER NOT NULL,
  device_key TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  PRIMARY KEY (kind, item_id, device_key)
)`,
];

// Columns added to existing tables by later migrations.
// SQLite has no "ADD COLUMN IF NOT EXISTS", so each is added only when missing.
const ADDED_COLUMNS: { table: string; column: string; type: string }[] = [
  { table: "draws", column: "user_key", type: "TEXT" }, // 0006
  { table: "user_fortunes", column: "in_pool", type: "INTEGER NOT NULL DEFAULT 0" }, // 0014
  { table: "contacts", column: "read_at", type: "INTEGER" }, // 0015 retention
  { table: "push_subscriptions", column: "updated_at", type: "INTEGER" }, // 0015 retention
];

// Indexes that need the added columns above
const AFTER_COLUMNS = [
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_draws_user_day ON draws(user_key, draw_date)`, // 0006
];

async function ensureSchema(db: D1Database): Promise<void> {
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  // 0010 backfill, once: carry reactions already saved on draws into the
  // aggregate table (only while it is still empty, so counts never reset).
  const agg = await db.prepare("SELECT COUNT(*) AS n FROM fortune_reactions").first<{ n: number }>();
  if (!agg || agg.n === 0) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO fortune_reactions (fortune_id, hit_count, miss_count)
         SELECT fortune_id,
                SUM(CASE WHEN reaction = 'hit' THEN 1 ELSE 0 END),
                SUM(CASE WHEN reaction = 'miss' THEN 1 ELSE 0 END)
         FROM draws WHERE reaction IN ('hit', 'miss') GROUP BY fortune_id`,
      )
      .run();
  }
  for (const { table, column, type } of ADDED_COLUMNS) {
    const has = await db
      .prepare("SELECT 1 AS ok FROM pragma_table_info(?) WHERE name = ?")
      .bind(table, column)
      .first();
    if (!has) {
      try {
        await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run();
      } catch (err) {
        // Another request may have added it at the same moment
        if (!String(err).includes("duplicate column")) throw err;
      }
    }
  }
  await db.batch(AFTER_COLUMNS.map((sql) => db.prepare(sql)));
  // 0015 backfill: contacts marked read before read_at existed get their
  // creation time, so the 1-year retention clock (lib/retention.ts) also
  // covers them instead of keeping them forever. Idempotent.
  await db
    .prepare("UPDATE contacts SET read_at = created_at WHERE status = 'read' AND read_at IS NULL")
    .run();
}

let schemaReady: Promise<unknown> | null = null;

export async function getDb(): Promise<D1Database> {
  const db = env.DB;
  if (!schemaReady) {
    schemaReady = ensureSchema(db).catch((err: unknown) => {
      schemaReady = null; // try again on the next request
      throw err;
    });
  }
  await schemaReady;
  return db;
}
