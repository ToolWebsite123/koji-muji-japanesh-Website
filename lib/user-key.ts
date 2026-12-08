// Who is drawing (PRD G1, Section 12 "Draw logic" step 2).
// Logged-in users: "u:<user id>" (G2). Everyone else: a random anonymous id
// in a signed cookie, "a:<22 random chars>". No name, email or IP is stored.

import { readCookie, serializeCookie, signText, verifyText } from "./cookies";

export const USER_COOKIE = "kk_uid";
// Browsers cap cookie lifetime at 400 days
export const USER_COOKIE_MAX_AGE = 60 * 60 * 24 * 400;
// Privacy policy: anonymous ids are removed from draws after 90 days (PRD Section 12)
export const ANON_KEEP_DAYS = 90;

const ANON_RE = /^a:[A-Za-z0-9_-]{22}$/;
const USER_RE = /^u:[A-Za-z0-9_-]{1,64}$/;

export function isUserKey(key: string): boolean {
  return ANON_RE.test(key) || USER_RE.test(key);
}

export function isAnonKey(key: string): boolean {
  return ANON_RE.test(key);
}

export function newAnonKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return `a:${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

// Anonymous key from the signed cookie, or null if missing / tampered
export async function readAnonKey(cookieHeader: string | null, secret: string): Promise<string | null> {
  const key = await verifyText(readCookie(cookieHeader, USER_COOKIE), secret);
  return key && isAnonKey(key) ? key : null;
}

export async function anonKeyCookie(key: string, secret: string, secure: boolean): Promise<string> {
  return serializeCookie(USER_COOKIE, await signText(key, secret), { maxAge: USER_COOKIE_MAX_AGE, secure });
}
