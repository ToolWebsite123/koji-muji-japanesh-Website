// Host policy for the workers.dev preview address vs the real domain.
//
// While koimikujido-omikujido.com is not connected yet, the site is reachable on
// *.workers.dev. That copy must never be indexed (it would compete with
// the real domain later), so every workers.dev response carries
// X-Robots-Tag: noindex, nofollow. The real domain never gets that header.
//
// Redirects (DOMAIN_REDIRECTS_ENABLED = true, domain connected):
//   *.workers.dev/<path>      -> 301 https://koimikujido-omikujido.com/<path> (same path + query)
//   www.koimikujido-omikujido.com/<path> -> 301 https://koimikujido-omikujido.com/<path> (same path + query)
//   http://koimikujido-omikujido.com/<path> (x-forwarded-proto: http)
//                             -> 301 https://koimikujido-omikujido.com/<path> (same path + query)
// The http -> https upgrade is canonical-host only: workers.dev/www
// already land on the https canonical URL via the redirects above, and
// local dev (localhost, no forwarded proto) is never redirected.
export const DOMAIN_REDIRECTS_ENABLED = true;

export const CANONICAL_HOST = "koimikujido-omikujido.com";

export type HostPolicy = {
  // X-Robots-Tag value to add, or null for none
  xRobotsTag: string | null;
  // Absolute 301 target, or null to serve normally
  redirectTo: string | null;
};

export function hostPolicy(
  hostname: string,
  pathname: string,
  search: string,
  redirectsEnabled: boolean = DOMAIN_REDIRECTS_ENABLED,
  forwardedProto: string | null = null,
): HostPolicy {
  const host = hostname.toLowerCase();
  const isWorkersDev = host === "workers.dev" || host.endsWith(".workers.dev");
  const isWww = host === `www.${CANONICAL_HOST}`;
  if (redirectsEnabled && (isWorkersDev || isWww)) {
    return { xRobotsTag: null, redirectTo: `https://${CANONICAL_HOST}${pathname}${search}` };
  }
  // http -> https on the real domain only. x-forwarded-proto can be a
  // list ("http, https") when proxies chain; the first value is the
  // scheme the visitor used.
  const proto = forwardedProto?.split(",")[0]?.trim().toLowerCase();
  if (host === CANONICAL_HOST && proto === "http") {
    return { xRobotsTag: null, redirectTo: `https://${CANONICAL_HOST}${pathname}${search}` };
  }
  return {
    xRobotsTag: isWorkersDev ? "noindex, nofollow" : null,
    redirectTo: null,
  };
}
