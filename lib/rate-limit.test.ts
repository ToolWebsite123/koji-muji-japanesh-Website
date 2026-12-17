import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { checkRateLimit, clientIp, nextCount, RATE_LIMITS, rateLimitKey } from "./rate-limit";

// Minimal D1-shaped adapter over node:sqlite so the real SQL runs in tests.
function fakeDb() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(
    "CREATE TABLE rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0, window_start INTEGER NOT NULL)",
  );
  const db = {
    prepare(sql: string) {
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
      };
      return stmt;
    },
  };
  return db as unknown as D1Database;
}

const req = (ip: string) =>
  new Request("https://koimikujido.com/api/backup/restore", {
    method: "POST",
    headers: { "cf-connecting-ip": ip, Origin: "https://koimikujido.com" },
  });

describe("rate limit", () => {
  it("window logic: first hit, increments, resets after the window", () => {
    expect(nextCount(null, 1000, 600)).toEqual({ count: 1, windowStart: 1000 });
    expect(nextCount({ count: 3, windowStart: 1000 }, 1200, 600)).toEqual({ count: 4, windowStart: 1000 });
    expect(nextCount({ count: 3, windowStart: 1000 }, 1601, 600)).toEqual({ count: 1, windowStart: 1601 });
  });

  it("reads the Cloudflare IP first and never stores it raw in the key", async () => {
    const r = new Request("https://example.com/", {
      headers: { "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "198.51.100.1" },
    });
    expect(clientIp(r)).toBe("203.0.113.9");
    const key = await rateLimitKey("restore", "203.0.113.9");
    expect(key).toMatch(/^restore:[0-9a-f]{32}$/);
    expect(key).not.toContain("203");
    expect(await rateLimitKey("restore", "203.0.113.9")).toBe(key);
    expect(await rateLimitKey("draw", "203.0.113.9")).not.toBe(key);
  });

  it("restore: allows the limit, then 429s with a retry time, per IP", async () => {
    const db = fakeDb();
    const now = 1_700_000_000_000;
    const { limit, windowMs } = RATE_LIMITS.restore;
    for (let i = 0; i < limit; i++) {
      expect(await checkRateLimit(db, "restore", req("203.0.113.1"), now + i, () => 1)).toEqual({ ok: true });
    }
    const blocked = await checkRateLimit(db, "restore", req("203.0.113.1"), now + limit, () => 1);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.retryAfterSec).toBeGreaterThan(0);
    // A different IP is unaffected, and the window resets afterwards
    expect(await checkRateLimit(db, "restore", req("203.0.113.2"), now + limit, () => 1)).toEqual({ ok: true });
    expect(await checkRateLimit(db, "restore", req("203.0.113.1"), now + windowMs + 1, () => 1)).toEqual({
      ok: true,
    });
  });

  it("localhost without a Cloudflare IP is exempt (dev and E2E)", async () => {
    const db = fakeDb();
    const local = new Request("http://localhost:5180/api/draw", { method: "POST" });
    for (let i = 0; i < RATE_LIMITS.draw.limit + 5; i++) {
      expect(await checkRateLimit(db, "draw", local, Date.now(), () => 1)).toEqual({ ok: true });
    }
  });

  it("fails open if the database errors", async () => {
    const broken = {
      prepare() {
        throw new Error("db down");
      },
    } as unknown as D1Database;
    expect(await checkRateLimit(broken, "draw", req("203.0.113.3"), Date.now(), () => 1)).toEqual({ ok: true });
  });
});
