import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { CONTACT_KEEP_DAYS, PUSH_KEEP_DAYS, retentionCleanupSql } from "./retention";

// Runs the real cleanup SQL against a seeded in-memory database: the
// privacy policy §3 deadlines must delete exactly the expired rows.
describe("retentionCleanupSql (privacy policy §3)", () => {
  const now = Date.UTC(2027, 0, 1);
  const day = 86_400_000;
  const ago = (days: number) => now - days * day;

  function seeded() {
    const db = new DatabaseSync(":memory:");
    db.exec(`
      CREATE TABLE voices (id INTEGER PRIMARY KEY, moderation TEXT, device_key TEXT, created_at INTEGER);
      CREATE TABLE posts (id INTEGER PRIMARY KEY, moderation TEXT, care INTEGER, device_key TEXT, created_at INTEGER);
      CREATE TABLE voice_likes (voice_id INTEGER, device_key TEXT);
      CREATE TABLE post_likes (post_id INTEGER, device_key TEXT);
      CREATE TABLE user_fortunes (id INTEGER PRIMARY KEY, moderation TEXT, care INTEGER, device_key TEXT, ip_hash TEXT, created_at INTEGER);
      CREATE TABLE ema_wishes (id INTEGER PRIMARY KEY, moderation TEXT, care INTEGER, device_key TEXT, created_at INTEGER);
      CREATE TABLE reports (kind TEXT, item_id INTEGER, device_key TEXT);
      CREATE TABLE contacts (id INTEGER PRIMARY KEY, status TEXT, read_at INTEGER, created_at INTEGER);
      CREATE TABLE push_subscriptions (endpoint TEXT PRIMARY KEY, created_at INTEGER, updated_at INTEGER);
    `);
    const ins = (sql: string, ...args: (string | number | null)[]) => db.prepare(sql).run(...(args as never[]));
    // ema: old rejected/care/pending go, approved stays but loses device link
    ins("INSERT INTO ema_wishes VALUES (1,'rejected',0,'d',?)", ago(31));
    ins("INSERT INTO ema_wishes VALUES (2,'pending',1,'d',?)", ago(31));
    ins("INSERT INTO ema_wishes VALUES (3,'pending',0,'d',?)", ago(91));
    ins("INSERT INTO ema_wishes VALUES (4,'approved',0,'device-x',?)", ago(91));
    ins("INSERT INTO ema_wishes VALUES (5,'pending',0,'d',?)", ago(10));
    ins("INSERT INTO reports VALUES ('ema',1,'d')");
    ins("INSERT INTO reports VALUES ('ema',4,'d')");
    // contacts: read >1y ago goes; unread never auto-deleted; recent read stays
    ins("INSERT INTO contacts VALUES (1,'read',?,?)", ago(CONTACT_KEEP_DAYS + 1), ago(400));
    ins("INSERT INTO contacts VALUES (2,'new',NULL,?)", ago(800));
    ins("INSERT INTO contacts VALUES (3,'read',?,?)", ago(10), ago(400));
    // push: stale by updated_at, stale legacy (no updated_at), fresh refresh stays
    ins("INSERT INTO push_subscriptions VALUES ('old',?,?)", ago(800), ago(PUSH_KEEP_DAYS + 1));
    ins("INSERT INTO push_subscriptions VALUES ('legacy',?,NULL)", ago(PUSH_KEEP_DAYS + 1));
    ins("INSERT INTO push_subscriptions VALUES ('fresh',?,?)", ago(800), ago(3));
    return db;
  }

  it("deletes only the expired ema / contact / push rows", () => {
    const db = seeded();
    for (const { sql, binds } of retentionCleanupSql(now)) {
      db.prepare(sql).run(...(binds as never[]));
    }
    const ema = db.prepare("SELECT id, device_key FROM ema_wishes ORDER BY id").all() as {
      id: number;
      device_key: string;
    }[];
    expect(ema).toEqual([
      { id: 4, device_key: "" },
      { id: 5, device_key: "d" },
    ]);
    const reports = db.prepare("SELECT item_id FROM reports WHERE kind='ema'").all() as { item_id: number }[];
    expect(reports).toEqual([{ item_id: 4 }]);
    const contacts = db.prepare("SELECT id FROM contacts ORDER BY id").all() as { id: number }[];
    expect(contacts).toEqual([{ id: 2 }, { id: 3 }]);
    const push = db.prepare("SELECT endpoint FROM push_subscriptions").all() as { endpoint: string }[];
    expect(push).toEqual([{ endpoint: "fresh" }]);
  });

  it("contacts/push binds are exactly one year before now", () => {
    const list = retentionCleanupSql(now);
    const contact = list.find((s) => s.sql.includes("contacts"));
    const push = list.find((s) => s.sql.includes("push_subscriptions"));
    expect(contact?.binds).toEqual([now - CONTACT_KEEP_DAYS * day]);
    expect(push?.binds).toEqual([now - PUSH_KEEP_DAYS * day]);
    expect(contact?.sql).toMatch(/status = 'read'/);
  });
});
