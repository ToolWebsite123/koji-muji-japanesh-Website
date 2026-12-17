import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import {
  createPairLink,
  isPairExpired,
  isValidPairToken,
  newPairToken,
  PAIR_TTL_MS,
  pairTokenHash,
  resolvePairLink,
} from "./pair";

// Minimal D1-shaped adapter over node:sqlite so the real SQL runs in tests.
function fakeDb() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`
    CREATE TABLE pair_links (
      token_hash TEXT PRIMARY KEY,
      draw_slug TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
  `);
  const make = (sql: string) => {
    let args: unknown[] = [];
    const stmt = {
      bind(...a: unknown[]) {
        args = a;
        return stmt;
      },
      async first<T>() {
        return (sqlite.prepare(sql).get(...(args as never[])) as T) ?? null;
      },
      async run() {
        sqlite.prepare(sql).run(...(args as never[]));
        return { meta: { changes: 1 } };
      },
      _runSync() {
        sqlite.prepare(sql).run(...(args as never[]));
      },
    };
    return stmt;
  };
  const db = {
    prepare: make,
    async batch(stmts: { _runSync(): void }[]) {
      for (const s of stmts) s._runSync();
      return [];
    },
  };
  return { db: db as unknown as D1Database, sqlite };
}

describe("ふたりみくじ pair links", () => {
  it("tokens are 43-char base64url and unique", () => {
    const a = newPairToken();
    const b = newPairToken();
    expect(isValidPairToken(a)).toBe(true);
    expect(a).toHaveLength(43);
    expect(a).not.toBe(b);
    expect(isValidPairToken("short")).toBe(false);
    expect(isValidPairToken("a".repeat(42) + "!")).toBe(false);
  });

  it("only the hash is stored, never the token", async () => {
    const { db, sqlite } = fakeDb();
    const { token } = await createPairLink(db, "aaaaaaaaaa", 1_000);
    const row = sqlite.prepare("SELECT token_hash FROM pair_links").get() as { token_hash: string };
    expect(row.token_hash).toBe(await pairTokenHash(token));
    expect(row.token_hash).not.toContain(token);
  });

  it("resolves within 24 hours and stops after expiry", async () => {
    const { db } = fakeDb();
    const now = 1_700_000_000_000;
    const { token, expiresAt } = await createPairLink(db, "bbbbbbbbbb", now);
    expect(expiresAt).toBe(now + PAIR_TTL_MS);
    expect(await resolvePairLink(db, token, now + PAIR_TTL_MS - 1)).toEqual({
      slug: "bbbbbbbbbb",
      expiresAt,
    });
    expect(await resolvePairLink(db, token, now + PAIR_TTL_MS)).toBeNull();
    expect(isPairExpired(expiresAt, expiresAt)).toBe(true);
  });

  it("unknown or malformed tokens resolve to null", async () => {
    const { db } = fakeDb();
    expect(await resolvePairLink(db, newPairToken())).toBeNull();
    expect(await resolvePairLink(db, "not-a-token")).toBeNull();
  });

  it("creating a link deletes expired rows", async () => {
    const { db, sqlite } = fakeDb();
    await createPairLink(db, "cccccccccc", 0);
    await createPairLink(db, "dddddddddd", PAIR_TTL_MS + 1);
    const rows = sqlite.prepare("SELECT draw_slug FROM pair_links").all() as { draw_slug: string }[];
    expect(rows).toEqual([{ draw_slug: "dddddddddd" }]);
  });
});
