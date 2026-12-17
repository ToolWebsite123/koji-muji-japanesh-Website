// Who may open /admin. There is no user login on this site; this is the
// owner's single door, protected in code (Cloudflare Access needed a card
// for its free plan, so it is not used).
//
// - The owner sets one long random ADMIN_SECRET as a Worker secret. The
//   value never lives in code, git or chat.
// - Entering it on /admin sets a signed, HttpOnly session cookie
//   (HMAC-SHA256 with the same secret, 12-hour expiry). Login attempts are
//   rate-limited per IP (lib/rate-limit.ts "admin-login").
// - Without ADMIN_SECRET (or a too-short one) the admin fails closed:
//   the login page only says the secret still needs to be set.

import { readCookie, signText, verifyText } from "./cookies";

export const ADMIN_COOKIE = "kk_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours
export const ADMIN_SECRET_MIN_LENGTH = 12;

export function isLocalRequest(url: string): boolean {
  const host = new URL(url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
}

export function adminConfigured(secret: string | undefined): secret is string {
  return typeof secret === "string" && secret.length >= ADMIN_SECRET_MIN_LENGTH;
}

// Compare secrets without leaking length or matching prefix through timing:
// both sides are hashed first, then every byte is compared.
export async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const va = new Uint8Array(da);
  const vb = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

export async function checkAdminSecret(input: string, secret: string | undefined): Promise<boolean> {
  if (!adminConfigured(secret) || !input) return false;
  return timingSafeEqual(input, secret);
}

export async function createAdminSession(secret: string, now = Date.now()): Promise<string> {
  return signText(JSON.stringify({ exp: now + ADMIN_SESSION_MAX_AGE * 1000 }), secret);
}

export async function verifyAdminSession(
  cookieValue: string | undefined,
  secret: string | undefined,
  now = Date.now(),
): Promise<boolean> {
  if (!adminConfigured(secret) || !cookieValue) return false;
  const text = await verifyText(cookieValue, secret);
  if (!text) return false;
  try {
    const data = JSON.parse(text) as { exp?: unknown };
    return typeof data.exp === "number" && data.exp > now;
  } catch {
    return false;
  }
}

export async function adminAllowed(
  request: { url: string; headers: Headers },
  secret: string | undefined,
): Promise<boolean> {
  return verifyAdminSession(readCookie(request.headers.get("cookie"), ADMIN_COOKIE), secret);
}
