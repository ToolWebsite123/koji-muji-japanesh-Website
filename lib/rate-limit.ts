// Light per-IP rate limits for the write APIs that have no Turnstile
// (draw / backup / restore / reaction). Same-origin is checked separately
// (lib/ugc-server.ts `sameOrigin`).
//
// Why: without a limit, a script could rotate cookies and burn the free-tier
// D1 write quota (and the daily 大大吉 quota), or brute-force backup codes.
// Limits are generous so real visitors — including a whole school or family
// behind one shared IP — never hit them in normal use.
//
// The IP itself is never stored: only a truncated SHA-256 hash of it, in a
// small D1 table (migration 0009). One row per bucket+IP, overwritten each
// window, with occasional cleanup of old rows.

export const RATE_LIMITS = {
  // One draw per day per device; 60/hour per IP leaves room for shared IPs
  draw: { limit: 60, windowMs: 60 * 60 * 1000 },
  reaction: { limit: 60, windowMs: 60 * 60 * 1000 },
  // ふたりみくじ link creation: a few links a day is plenty
  pair: { limit: 20, windowMs: 60 * 60 * 1000 },
  backup: { limit: 20, windowMs: 60 * 60 * 1000 },
  // Backup codes are the brute-force target: much tighter
  restore: { limit: 10, windowMs: 10 * 60 * 1000 },
  // Admin secret guesses: 10 tries per 15 minutes per IP
  "admin-login": { limit: 10, windowMs: 15 * 60 * 1000 },
} as const;

export type RateBucket = keyof typeof RATE_LIMITS;

// The visitor IP as Cloudflare reports it; fallbacks for local dev/tests.
export function clientIp(request: Request): string {
  const cf = request.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}

export async function rateLimitKey(bucket: RateBucket, ip: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return `${bucket}:${hex.slice(0, 32)}`;
}

// Pure window logic, mirrored by the SQL in checkRateLimit (unit-tested).
export function nextCount(
  prev: { count: number; windowStart: number } | null,
  now: number,
  windowMs: number,
): { count: number; windowStart: number } {
  if (!prev || prev.windowStart <= now - windowMs) return { count: 1, windowStart: now };
  return { count: prev.count + 1, windowStart: prev.windowStart };
}

export type RateResult = { ok: true } | { ok: false; retryAfterSec: number };

// Counts this attempt and says whether it may proceed. Fails open on a
// database error: a broken counter must never lock real visitors out.
export async function checkRateLimit(
  db: D1Database,
  bucket: RateBucket,
  request: Request,
  now = Date.now(),
  random = Math.random,
): Promise<RateResult> {
  const { limit, windowMs } = RATE_LIMITS[bucket];
  // Local development and E2E have no Cloudflare IP and draw many times from
  // one machine; production requests always carry cf-connecting-ip.
  const host = new URL(request.url).hostname;
  if (!request.headers.get("cf-connecting-ip") && (host === "localhost" || host === "127.0.0.1")) {
    return { ok: true };
  }
  try {
    const key = await rateLimitKey(bucket, clientIp(request));
    const row = await db
      .prepare(
        `INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN window_start <= ? THEN 1 ELSE count + 1 END,
           window_start = CASE WHEN window_start <= ? THEN ? ELSE window_start END
         RETURNING count, window_start`,
      )
      .bind(key, now, now - windowMs, now - windowMs, now)
      .first<{ count: number; window_start: number }>();
    // About 1 attempt in 50 also removes rows older than a day
    if (random() < 0.02) {
      await db.prepare("DELETE FROM rate_limits WHERE window_start < ?").bind(now - 86_400_000).run();
    }
    if (!row || row.count <= limit) return { ok: true };
    const retryAfterSec = Math.max(1, Math.ceil((row.window_start + windowMs - now) / 1000));
    return { ok: false, retryAfterSec };
  } catch (err) {
    console.error("rate limit check failed", err);
    return { ok: true };
  }
}

export function rateLimitedResponse(retryAfterSec: number): Response {
  return new Response(JSON.stringify({ ok: false, error: "rate_limited" }), {
    status: 429,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Retry-After": String(retryAfterSec),
    },
  });
}
