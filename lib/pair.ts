// ふたりみくじ: a 24-hour share link so two people can see the same result.
//
// The owner creates a link from their result page. The link carries a random
// 256-bit token; only its SHA-256 hash is stored in D1 (pair_links), so the
// database alone cannot rebuild a link, and guessing one is not feasible.
// No nickname or other personal data is in the link, and the pair page always
// hides the nickname and love status. After 24 hours the link stops working
// (expired rows are deleted when a new link is made, keeping D1 tiny).

export const PAIR_TTL_MS = 24 * 60 * 60 * 1000;

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export function isValidPairToken(token: string): boolean {
  return TOKEN_RE.test(token);
}

// 32 random bytes as base64url (43 characters, no padding)
export function newPairToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export async function pairTokenHash(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function pairExpiry(now = Date.now()): number {
  return now + PAIR_TTL_MS;
}

export function isPairExpired(expiresAt: number, now = Date.now()): boolean {
  return expiresAt <= now;
}

// Create a link for a draw and return the token to put in the URL.
// Also deletes expired links so the table never grows.
export async function createPairLink(
  db: D1Database,
  slug: string,
  now = Date.now(),
): Promise<{ token: string; expiresAt: number }> {
  const token = newPairToken();
  const expiresAt = pairExpiry(now);
  await db.batch([
    db.prepare("DELETE FROM pair_links WHERE expires_at <= ?").bind(now),
    db
      .prepare("INSERT INTO pair_links (token_hash, draw_slug, created_at, expires_at) VALUES (?, ?, ?, ?)")
      .bind(await pairTokenHash(token), slug, now, expiresAt),
  ]);
  return { token, expiresAt };
}

// The draw slug behind a live link, or null when unknown/expired.
export async function resolvePairLink(
  db: D1Database,
  token: string,
  now = Date.now(),
): Promise<{ slug: string; expiresAt: number } | null> {
  if (!isValidPairToken(token)) return null;
  const row = await db
    .prepare("SELECT draw_slug, expires_at FROM pair_links WHERE token_hash = ?")
    .bind(await pairTokenHash(token))
    .first<{ draw_slug: string; expires_at: number }>();
  if (!row || isPairExpired(row.expires_at, now)) return null;
  return { slug: row.draw_slug, expiresAt: row.expires_at };
}
