import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import {
  ADMIN_LOGIN_MAX_FAILURES,
  ADMIN_LOGIN_WINDOW_MS,
  adminLoginIp,
  checkAdminLoginBlock,
  checkRateLimit,
  checkReadRateLimit,
  clearAdminLoginFailures,
  clientIp,
  nextCount,
  RATE_LIMITS,
  READ_RATE_LIMITS,
  rateLimitKey,
  recordAdminLoginFailure,
} from "./rate-limit";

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
  return Object.assign(db, { sqlite }) as unknown as D1Database & { sqlite: DatabaseSync };
}

const req = (ip: string) =>
  new Request("https://www.koimikujido-omikujido.com/api/backup/restore", {
    method: "POST",
    headers: { "cf-connecting-ip": ip, Origin: "https://www.koimikujido-omikujido.com" },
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

  it("like and report buckets exist and limit per IP (audit H7)", async () => {
    expect(RATE_LIMITS.like.limit).toBeGreaterThan(0);
    expect(RATE_LIMITS.report.limit).toBeGreaterThan(0);
    const db = fakeDb();
    const now = 1_700_000_000_000;
    for (const bucket of ["like", "report"] as const) {
      const { limit } = RATE_LIMITS[bucket];
      for (let i = 0; i < limit; i++) {
        expect(await checkRateLimit(db, bucket, req("203.0.113.20"), now + i, () => 1)).toEqual({ ok: true });
      }
      const blocked = await checkRateLimit(db, bucket, req("203.0.113.20"), now + limit, () => 1);
      expect(blocked.ok, bucket).toBe(false);
      // Buckets are independent: the other bucket/IP still passes
      expect(await checkRateLimit(db, bucket, req("203.0.113.21"), now + limit, () => 1)).toEqual({ ok: true });
    }
  });

  it("contact/voice/post buckets exist and limit per IP", async () => {
    const db = fakeDb();
    const now = 1_700_000_000_000;
    for (const bucket of ["contact", "voice", "post"] as const) {
      const { limit } = RATE_LIMITS[bucket];
      expect(limit, bucket).toBeGreaterThan(0);
      for (let i = 0; i < limit; i++) {
        expect(await checkRateLimit(db, bucket, req("203.0.113.30"), now + i, () => 1)).toEqual({ ok: true });
      }
      const blocked = await checkRateLimit(db, bucket, req("203.0.113.30"), now + limit, () => 1);
      expect(blocked.ok, bucket).toBe(false);
      if (!blocked.ok) expect(blocked.retryAfterSec).toBeGreaterThan(0);
      // A different IP is unaffected
      expect(await checkRateLimit(db, bucket, req("203.0.113.31"), now + limit, () => 1)).toEqual({ ok: true });
    }
  });

  it("read limiter (print/stats/similar): per IP and bucket, resets, localhost exempt", () => {
    const now = 1_700_000_100_000;
    const get = (ip: string) =>
      new Request("https://www.koimikujido-omikujido.com/api/print", { headers: { "cf-connecting-ip": ip } });
    for (const bucket of ["print", "stats", "similar"] as const) {
      const { limit, windowMs } = READ_RATE_LIMITS[bucket];
      for (let i = 0; i < limit; i++) {
        expect(checkReadRateLimit(bucket, get("203.0.113.30"), now + i), bucket).toEqual({ ok: true });
      }
      const blocked = checkReadRateLimit(bucket, get("203.0.113.30"), now + limit);
      expect(blocked.ok, bucket).toBe(false);
      if (!blocked.ok) expect(blocked.retryAfterSec).toBeGreaterThan(0);
      // Another IP is unaffected, and the window resets
      expect(checkReadRateLimit(bucket, get("203.0.113.31"), now + limit)).toEqual({ ok: true });
      expect(checkReadRateLimit(bucket, get("203.0.113.30"), now + windowMs + 1)).toEqual({ ok: true });
    }
    const local = new Request("http://localhost:5180/api/stats/today");
    for (let i = 0; i < READ_RATE_LIMITS.stats.limit + 5; i++) {
      expect(checkReadRateLimit("stats", local, now + i)).toEqual({ ok: true });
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

describe("admin login block", () => {
  const loginReq = (ip: string) =>
    new Request("https://www.koimikujido-omikujido.com/api/admin/login", {
      method: "POST",
      headers: { "cf-connecting-ip": ip, Origin: "https://www.koimikujido-omikujido.com" },
    });

  it("five wrong tries block the IP for 15 minutes; the block does not extend", async () => {
    const db = fakeDb();
    const now = 1_700_000_000_000;
    const req = loginReq("203.0.113.10");
    for (let i = 0; i < ADMIN_LOGIN_MAX_FAILURES - 1; i++) {
      await recordAdminLoginFailure(db, req, now + i * 1000);
      expect(await checkAdminLoginBlock(db, req, now + i * 1000)).toEqual({ ok: true });
    }
    // The fifth wrong try starts the block
    const fifth = now + 60_000;
    await recordAdminLoginFailure(db, req, fifth);
    const blocked = await checkAdminLoginBlock(db, req, fifth);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.retryAfterSec).toBe(ADMIN_LOGIN_WINDOW_MS / 1000);
    // More tries during the block do not push the end back
    await recordAdminLoginFailure(db, req, fifth + 10 * 60 * 1000);
    const still = await checkAdminLoginBlock(db, req, fifth + 10 * 60 * 1000);
    expect(still.ok).toBe(false);
    if (!still.ok) expect(still.retryAfterSec).toBe(5 * 60);
    // After 15 minutes from the fifth failure the IP may try again
    expect(await checkAdminLoginBlock(db, req, fifth + ADMIN_LOGIN_WINDOW_MS + 1000)).toEqual({ ok: true });
    // A different IP was never affected
    expect(await checkAdminLoginBlock(db, loginReq("203.0.113.11"), fifth)).toEqual({ ok: true });
  });

  it("a successful login clears the failure counter", async () => {
    const db = fakeDb();
    const now = 1_700_000_000_000;
    const req = loginReq("203.0.113.12");
    for (let i = 0; i < ADMIN_LOGIN_MAX_FAILURES - 1; i++) await recordAdminLoginFailure(db, req, now + i);
    await clearAdminLoginFailures(db, req);
    for (let i = 0; i < ADMIN_LOGIN_MAX_FAILURES - 1; i++) await recordAdminLoginFailure(db, req, now + 100 + i);
    expect(await checkAdminLoginBlock(db, req, now + 200)).toEqual({ ok: true });
  });

  it("stores only a hashed IP, never the raw address", async () => {
    const db = fakeDb();
    await recordAdminLoginFailure(db, loginReq("203.0.113.13"), 1_700_000_000_000);
    const rows = db.sqlite.prepare("SELECT key FROM rate_limits").all() as { key: string }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].key).toMatch(/^admin-login-fail:[0-9a-f]{32}$/);
    expect(rows[0].key).not.toContain("203");
  });

  it("trusts only the Cloudflare IP; localhost is exempt, other headerless requests share one bucket", () => {
    const spoofed = new Request("https://www.koimikujido-omikujido.com/api/admin/login", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.1" },
    });
    expect(adminLoginIp(spoofed)).toBe("unknown");
    expect(adminLoginIp(new Request("http://localhost:5180/api/admin/login", { method: "POST" }))).toBeNull();
    expect(adminLoginIp(loginReq("203.0.113.14"))).toBe("203.0.113.14");
  });
});
