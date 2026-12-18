// Signed cookie for "1 fortune per day" (PRD F4 + Section 12).
// The value is readable JSON plus an HMAC-SHA256 signature made with
// COOKIE_SECRET, so a visitor cannot edit it to draw again.

export const DRAW_COOKIE = "kk_draw";
export const DRAW_COOKIE_MAX_AGE = 60 * 60 * 24 * 31; // 31 days (covers the 30-day repeat rule)

export type DrawCookie = {
  d: string; // fortune day "YYYY-MM-DD" of the last draw
  s: string; // slug of that draw
  r: [string, string][]; // recent [fortuneId, day] for the 30-day rule
};

const enc = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

// Any text + HMAC signature: "<base64url text>.<base64url signature>"
export async function signText(text: string, secret: string): Promise<string> {
  const body = toBase64Url(enc.encode(text));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body));
  return `${body}.${toBase64Url(new Uint8Array(sig))}`;
}

// The original text if the signature is valid; otherwise null
export async function verifyText(value: string | undefined, secret: string): Promise<string | null> {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromBase64Url(sig), enc.encode(body));
    return ok ? new TextDecoder().decode(fromBase64Url(body)) : null;
  } catch {
    return null;
  }
}

export async function signCookie(data: DrawCookie, secret: string): Promise<string> {
  return signText(JSON.stringify(data), secret);
}

// Returns the data only if the signature is valid; otherwise null
export async function verifyCookie(value: string | undefined, secret: string): Promise<DrawCookie | null> {
  const text = await verifyText(value, secret);
  if (!text) return null;
  try {
    const data = JSON.parse(text) as DrawCookie;
    if (typeof data.d !== "string" || typeof data.s !== "string" || !Array.isArray(data.r)) return null;
    return data;
  } catch {
    return null;
  }
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return undefined;
}

export function serializeCookie(
  name: string,
  value: string,
  opts: { maxAge: number; secure: boolean; sameSite?: "Lax" | "Strict" },
): string {
  return [
    `${name}=${value}`,
    "Path=/",
    `Max-Age=${opts.maxAge}`,
    "HttpOnly",
    `SameSite=${opts.sameSite ?? "Lax"}`,
    opts.secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}
