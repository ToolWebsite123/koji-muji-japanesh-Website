// Light per-IP rate limits for the write APIs (draw / backup / restore /
// reaction / like / report, plus the Turnstile-backed contact / voice /
// post / ema / user-fortune: Turnstile slows bots, this caps cookie-
// rotation floods from one IP). Same-origin is
// checked separately (lib/ugc-server.ts `sameOrigin`).
// Read-only GET APIs (print / stats / similar) use the in-memory limiter
// at the bottom instead: a D1-backed check would write a rate_limits row
// on every read, burning the very write quota it is meant to protect.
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
  // みんなの恋ことば submissions: generous for shared school/family IPs,
  // stops cookie-rotation floods the per-device limit cannot see
  "user-fortune": { limit: 10, windowMs: 60 * 60 * 1000 },
  ema: { limit: 10, windowMs: 60 * 60 * 1000 },
  // みんなの声 / 恋の声 submissions: same allowance as ema/user-fortune
  // (per-device cap is POSTS_PER_DAY = 3; this sees cookie rotation)
  voice: { limit: 10, windowMs: 60 * 60 * 1000 },
  post: { limit: 10, windowMs: 60 * 60 * 1000 },
  // お問い合わせ: no per-device cap exists, so this is the only flood guard
  contact: { limit: 10, windowMs: 60 * 60 * 1000 },
  push: { limit: 10, windowMs: 60 * 60 * 1000 },
  // Like toggles write a row + recount each tap; same allowance as reaction
  like: { limit: 60, windowMs: 60 * 60 * 1000 },
  // Reports can auto-hide a post at 3 devices, so a flood matters more;
  // 30/hour still leaves room for a shared school/family IP
  report: { limit: 30, windowMs: 60 * 60 * 1000 },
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

// Truncated SHA-256 of an IP: the only form an IP is ever stored in
// (rate_limits keys, user_fortunes.ip_hash). The raw IP is never stored.
export async function ipHash(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.slice(0, 32);
}

export async function rateLimitKey(bucket: string, ip: string): Promise<string> {
  return `${bucket}:${await ipHash(ip)}`;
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

export function rateLimitedResponse(retryAfterSec: number, setCookie?: string | null): Response {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Retry-After": String(retryAfterSec),
  });
  if (setCookie) headers.append("Set-Cookie", setCookie);
  return new Response(JSON.stringify({ ok: false, error: "rate_limited" }), {
    status: 429,
    headers,
  });
}

// --- Read-only GET limiter (print / stats / similar) ----------------------
// In-memory per Worker isolate: approximate (each isolate counts on its
// own, counts reset when it restarts), but a flood from one IP is slowed
// without a D1 write per read. The IP is only a transient Map key in
// memory, never stored. Limits are generous: stats is fetched once per
// home visit, print once per sheet, similar is debounced while typing —
// all can share one school/family IP.
export const READ_RATE_LIMITS = {
  print: { limit: 120, windowMs: 60 * 1000 },
  stats: { limit: 300, windowMs: 60 * 1000 },
  similar: { limit: 120, windowMs: 60 * 1000 },
} as const;

export type ReadRateBucket = keyof typeof READ_RATE_LIMITS;

const readHits = new Map<string, { count: number; windowStart: number }>();

export function checkReadRateLimit(
  bucket: ReadRateBucket,
  request: Request,
  now = Date.now(),
): RateResult {
  const { limit, windowMs } = READ_RATE_LIMITS[bucket];
  // Local development and E2E: same exemption as checkRateLimit.
  const host = new URL(request.url).hostname;
  if (!request.headers.get("cf-connecting-ip") && (host === "localhost" || host === "127.0.0.1")) {
    return { ok: true };
  }
  // Bound memory: drop expired windows once the map grows large.
  if (readHits.size > 10_000) {
    for (const [key, v] of readHits) {
      if (v.windowStart <= now - windowMs) readHits.delete(key);
    }
  }
  const key = `${bucket}:${clientIp(request)}`;
  const next = nextCount(readHits.get(key) ?? null, now, windowMs);
  readHits.set(key, next);
  if (next.count <= limit) return { ok: true };
  const retryAfterSec = Math.max(1, Math.ceil((next.windowStart + windowMs - now) / 1000));
  return { ok: false, retryAfterSec };
}

// --- Admin login block ---------------------------------------------------
// Five wrong passwords per IP within 15 minutes block that IP for the
// next 15 minutes; during the block even the right password is refused.
// Only wrong tries count, a successful login clears the counter, and
// tries during the block do not extend it. Same rate_limits table and
// hashed-IP key as above; the raw IP is never stored.
//
// Only the Cloudflare IP is trusted here (x-forwarded-for can be faked
// by rotating it). Local development without a Cloudflare IP is exempt,
// as above; production requests always carry cf-connecting-ip. Any
// other request without it shares one "unknown" bucket rather than
// getting unlimited tries.
export const ADMIN_LOGIN_MAX_FAILURES = 5;
export const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000;

export function adminLoginIp(request: Request): string | null {
  const cf = request.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const host = new URL(request.url).hostname;
  if (host === "localhost" || host === "127.0.0.1") return null; // local dev / E2E
  return "unknown";
}

async function adminLoginKey(request: Request): Promise<string | null> {
  const ip = adminLoginIp(request);
  return ip === null ? null : rateLimitKey("admin-login-fail", ip);
}

// Is this IP currently blocked? Throws on a database error: the login
// route fails closed instead of allowing unlimited guesses.
export async function checkAdminLoginBlock(
  db: D1Database,
  request: Request,
  now = Date.now(),
): Promise<RateResult> {
  const key = await adminLoginKey(request);
  if (key === null) return { ok: true };
  const row = await db
    .prepare("SELECT count, window_start FROM rate_limits WHERE key = ?")
    .bind(key)
    .first<{ count: number; window_start: number }>();
  if (!row || row.count < ADMIN_LOGIN_MAX_FAILURES) return { ok: true };
  const retryAfterSec = Math.ceil((row.window_start + ADMIN_LOGIN_WINDOW_MS - now) / 1000);
  if (retryAfterSec <= 0) return { ok: true };
  return { ok: false, retryAfterSec };
}

// Count one wrong password. The fifth failure starts the 15-minute
// block (window_start moves to that moment); failures inside an
// existing block keep the original start, so the block never extends.
export async function recordAdminLoginFailure(
  db: D1Database,
  request: Request,
  now = Date.now(),
): Promise<void> {
  const key = await adminLoginKey(request);
  if (key === null) return;
  await db
    .prepare(
      `INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN window_start <= ? THEN 1 ELSE count + 1 END,
         window_start = CASE
           WHEN window_start <= ? THEN ?
           WHEN count >= ? THEN window_start
           WHEN count + 1 >= ? THEN ?
           ELSE window_start END`,
    )
    .bind(
      key,
      now,
      now - ADMIN_LOGIN_WINDOW_MS,
      now - ADMIN_LOGIN_WINDOW_MS,
      now,
      ADMIN_LOGIN_MAX_FAILURES,
      ADMIN_LOGIN_MAX_FAILURES,
      now,
    )
    .run();
}

// A successful login forgets earlier wrong tries from this IP.
export async function clearAdminLoginFailures(db: D1Database, request: Request): Promise<void> {
  const key = await adminLoginKey(request);
  if (key === null) return;
  await db.prepare("DELETE FROM rate_limits WHERE key = ?").bind(key).run();
}
