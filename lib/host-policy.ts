// Host policy for the workers.dev preview address vs the real domain.
//
// While koimikujido-omikujido.com is not connected yet, the site is reachable on
// *.workers.dev. That copy must never be indexed (it would compete with
// the real domain later), so every workers.dev response carries
// X-Robots-Tag: noindex, nofollow. The real domain never gets that header.
//
// Redirects are PREPARED BUT NOT ENABLED (DOMAIN_REDIRECTS_ENABLED = false):
//   *.workers.dev/<path>      -> 301 https://koimikujido-omikujido.com/<path> (same path + query)
//   www.koimikujido-omikujido.com/<path> -> 301 https://koimikujido-omikujido.com/<path> (same path + query)
// To enable after the domain is connected and verified live: flip the flag
// to true and deploy. Until then workers.dev keeps serving the site (with
// the noindex header above) so the owner can still preview it.
export const DOMAIN_REDIRECTS_ENABLED = false;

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
): HostPolicy {
  const host = hostname.toLowerCase();
  const isWorkersDev = host === "workers.dev" || host.endsWith(".workers.dev");
  const isWww = host === `www.${CANONICAL_HOST}`;
  if (redirectsEnabled && (isWorkersDev || isWww)) {
    return { xRobotsTag: null, redirectTo: `https://${CANONICAL_HOST}${pathname}${search}` };
  }
  return {
    xRobotsTag: isWorkersDev ? "noindex, nofollow" : null,
    redirectTo: null,
  };
}
