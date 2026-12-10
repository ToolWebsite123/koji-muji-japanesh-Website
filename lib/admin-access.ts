// Who may open /admin (Step 2). There is no user login on this site.
// - Development: only requests to localhost, and only while Access is not set up and the
//   request did not come through Cloudflare (no CF-Ray header). So it can never apply in production.
// - Production: Cloudflare Access (free) sits in front of /admin and /api/admin.
//   Access adds a signed JWT ("Cf-Access-Jwt-Assertion"). We verify it here too,
//   so the admin stays closed even if a request reaches the Worker another way.
//   Needs ACCESS_TEAM_DOMAIN (e.g. "yourteam.cloudflareaccess.com") and ACCESS_AUD
//   (the application's "Audience (AUD) tag"). Without them, admin is closed.

type Jwk = JsonWebKey & { kid?: string };

export type AccessConfig = { teamDomain?: string; aud?: string };

export function isLocalRequest(url: string): boolean {
  const host = new URL(url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
}

function b64urlToBytes(s: string): Uint8Array<ArrayBuffer> {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function b64urlJson<T>(s: string): T {
  return JSON.parse(new TextDecoder().decode(b64urlToBytes(s))) as T;
}

let certCache: { team: string; keys: Jwk[]; at: number } | null = null;

async function accessKeys(team: string, fetcher: typeof fetch): Promise<Jwk[]> {
  if (certCache && certCache.team === team && Date.now() - certCache.at < 60 * 60 * 1000) return certCache.keys;
  const res = await fetcher(`https://${team}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`Access certs: ${res.status}`);
  const { keys } = (await res.json()) as { keys: Jwk[] };
  certCache = { team, keys, at: Date.now() };
  return keys;
}

// Returns the email in a valid Access token, or null
export async function verifyAccessJwt(
  token: string,
  cfg: AccessConfig,
  fetcher: typeof fetch = fetch,
  now = Date.now(),
): Promise<string | null> {
  if (!cfg.teamDomain || !cfg.aud) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const header = b64urlJson<{ alg: string; kid?: string }>(parts[0]);
    const payload = b64urlJson<{ aud?: string | string[]; exp?: number; nbf?: number; iss?: string; email?: string }>(
      parts[1],
    );
    if (header.alg !== "RS256") return null;
    const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!auds.includes(cfg.aud)) return null;
    if (payload.iss !== `https://${cfg.teamDomain}`) return null;
    const sec = now / 1000;
    if (!payload.exp || payload.exp < sec || (payload.nbf && payload.nbf > sec + 60)) return null;

    const jwk = (await accessKeys(cfg.teamDomain, fetcher)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, [
      "verify",
    ]);
    const ok = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      b64urlToBytes(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    );
    return ok ? (payload.email ?? "admin") : null;
  } catch {
    return null;
  }
}

export async function adminAllowed(
  request: { url: string; headers: Headers },
  cfg: AccessConfig,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  const accessOn = !!cfg.teamDomain || !!cfg.aud;
  if (!accessOn && !request.headers.has("CF-Ray") && isLocalRequest(request.url)) return true;
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return false;
  return (await verifyAccessJwt(token, cfg, fetcher)) !== null;
}

// Test helper: forget cached certs
export function clearAccessCache() {
  certCache = null;
}
