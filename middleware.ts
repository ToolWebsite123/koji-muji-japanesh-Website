import { NextResponse, type NextRequest } from "next/server";
import { pageCacheControl, staticCacheControl } from "@/lib/cache-headers";
import { hostPolicy } from "@/lib/host-policy";
import { SECURITY_HEADERS } from "@/lib/security-headers";

// Adds the security headers (lib/security-headers.ts) to every page and API
// response, plus cache headers from lib/cache-headers.ts: long-lived for
// content-named static files (font pieces, OG images) and public /
// Cloudflare-cacheable for the prerendered public pages. Dynamic pages
// (/draw, /result, /post, /admin, ...) and APIs get no cache header here
// and keep the framework default (private, no-store).
//
// Host policy (lib/host-policy.ts): *.workers.dev responses also get
// X-Robots-Tag: noindex, nofollow so the preview copy is never indexed;
// koimikujido-omikujido.com never does. The workers.dev -> domain and www -> bare
// 301s live there behind DOMAIN_REDIRECTS_ENABLED (true: domain live),
// plus the http -> https 301 for the bare domain when x-forwarded-proto
// says the visitor arrived over plain http.
//
// The matcher covers favicon/icons/manifest/sw.js too, so the X-Robots-Tag
// and the long cache headers (lib/cache-headers.ts) reach them. Only
// _next/static build chunks are excluded: they are served as assets
// without the Worker (cloudflare.config.ts runWorkerFirst).
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const hostname = (request.headers.get("host") ?? request.nextUrl.hostname).split(":")[0];
  const policy = hostPolicy(hostname, pathname, request.nextUrl.search, undefined, request.headers.get("x-forwarded-proto"));
  if (policy.redirectTo) {
    const redirect = NextResponse.redirect(policy.redirectTo, 301);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      redirect.headers.set(name, value);
    }
    return redirect;
  }
  const response = NextResponse.next();
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  if (policy.xRobotsTag) response.headers.set("X-Robots-Tag", policy.xRobotsTag);
  const cacheControl = staticCacheControl(pathname) ?? pageCacheControl(pathname);
  if (cacheControl) response.headers.set("Cache-Control", cacheControl);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
