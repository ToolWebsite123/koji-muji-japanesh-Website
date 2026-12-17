import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { applyReaction, getReactionCounts, reactionDelta } from "./reactions";

// Minimal D1-shaped adapter over node:sqlite so the real SQL runs in tests.
function fakeDb() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`
    CREATE TABLE draws (slug TEXT PRIMARY KEY, fortune_id TEXT NOT NULL, reaction TEXT);
    CREATE TABLE fortune_reactions (
      fortune_id TEXT PRIMARY KEY,
      hit_count INTEGER NOT NULL DEFAULT 0,
      miss_count INTEGER NOT NULL DEFAULT 0
    );
    INSERT INTO draws VALUES ('aaaaaaaaaa', 'f001', NULL), ('bbbbbbbbbb', 'f001', NULL);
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
  return db as unknown as D1Database;
}

describe("aggregate reactions", () => {
  it("delta: first press, change of mind, same press again", () => {
    expect(reactionDelta(null, "hit")).toEqual({ hit: 1, miss: 0 });
    expect(reactionDelta("hit", "miss")).toEqual({ hit: -1, miss: 1 });
    expect(reactionDelta("hit", "hit")).toEqual({ hit: 0, miss: 0 });
  });

  it("counts start at 0 and only move by real presses", async () => {
    const db = fakeDb();
    expect(await getReactionCounts(db, "f001")).toEqual({ hit: 0, miss: 0 });
    expect(await applyReaction(db, "aaaaaaaaaa", "f001", null, "hit")).toEqual({ hit: 1, miss: 0 });
    // Same device pressing again cannot inflate the total
    expect(await applyReaction(db, "aaaaaaaaaa", "f001", "hit", "hit")).toEqual({ hit: 1, miss: 0 });
    // Changing your mind moves the total
    expect(await applyReaction(db, "aaaaaaaaaa", "f001", "hit", "miss")).toEqual({ hit: 0, miss: 1 });
    expect(await applyReaction(db, "bbbbbbbbbb", "f001", null, "hit")).toEqual({ hit: 1, miss: 1 });
    // A different fortune is unaffected
    expect(await getReactionCounts(db, "f002")).toEqual({ hit: 0, miss: 0 });
  });
});
