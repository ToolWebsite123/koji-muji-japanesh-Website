// Host policy: www is the canonical host (owner decision, 2027-01-02).
//
// Redirects (DOMAIN_REDIRECTS_ENABLED = true, domain connected):
//   www.koimikujido-omikujido.com/<path>  -> served normally (200)
//   koimikujido-omikujido.com/<path>      -> 301 https://www.koimikujido-omikujido.com/<path>
//   *.workers.dev/<path>                  -> 301 https://www.koimikujido-omikujido.com/<path>
//   http://(www.|)koimikujido-omikujido.com/<path> (x-forwarded-proto: http)
//                                         -> 301 https://www.koimikujido-omikujido.com/<path>
// Same path + query always. Local dev (localhost, no forwarded proto)
// is never redirected. When redirects are disabled, workers.dev still
// carries X-Robots-Tag: noindex, nofollow so the preview copy can
// never compete with the real domain in search.
export const DOMAIN_REDIRECTS_ENABLED = true;

export const CANONICAL_HOST = "www.koimikujido-omikujido.com";
export const BARE_HOST = "koimikujido-omikujido.com";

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
  const isBare = host === BARE_HOST;
  if (redirectsEnabled && (isWorkersDev || isBare)) {
    return { xRobotsTag: null, redirectTo: `https://${CANONICAL_HOST}${pathname}${search}` };
  }
  // http -> https on the canonical www host. x-forwarded-proto can be a
  // list ("http, https") when proxies chain; the first value is the
  // scheme the visitor used. (Bare http already lands on https www via
  // the redirect above.)
  const proto = forwardedProto?.split(",")[0]?.trim().toLowerCase();
  if (host === CANONICAL_HOST && proto === "http") {
    return { xRobotsTag: null, redirectTo: `https://${CANONICAL_HOST}${pathname}${search}` };
  }
  return {
    xRobotsTag: isWorkersDev ? "noindex, nofollow" : null,
    redirectTo: null,
  };
}
