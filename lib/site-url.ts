// The ONE place for the production address. Used for canonical URLs, the
// sitemap and absolute links. Change it here only (never hard-code the domain).
export const SITE_URL = "https://koimikujido.com";

// ---------------------------------------------------------------------------
// Share images (og:image / twitter:image) must load on the host that serves
// the page TODAY: the workers.dev address now, koimikujido.com once the
// domain is connected. So the image origin is derived from the request Host
// header instead of SITE_URL — when the domain moves, previews keep working
// with no code change. Canonical URLs and og:url are NOT affected: they keep
// using SITE_URL via metadataBase.
//
// Host-header spoofing guard: only our own hosts are trusted. Anything else
// (a made-up Host, userinfo/path tricks, look-alike domains) falls back to
// SITE_URL, so a forged request can never point og:image at another site.
// Public hosts always get https and no port; localhost keeps its dev port.
// ---------------------------------------------------------------------------

const PUBLIC_HOSTS = new Set(["koimikujido.com", "www.koimikujido.com"]);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function ogOrigin(hostHeader: string | null | undefined): string {
  if (!hostHeader) return SITE_URL;
  let url: URL;
  try {
    url = new URL(`http://${hostHeader.trim().toLowerCase()}`);
  } catch {
    return SITE_URL;
  }
  // A real Host header is exactly "host" or "host:port" — reject anything
  // with userinfo, a path or a query smuggled into it.
  if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return SITE_URL;
  const host = url.hostname.replace(/\.$/, "");
  if (LOCAL_HOSTS.has(host)) return `http://${url.host}`;
  if (PUBLIC_HOSTS.has(host) || host.endsWith(".workers.dev")) return `https://${host}`;
  return SITE_URL;
}
