import { NextResponse, type NextRequest } from "next/server";
import { pageCacheControl, staticCacheControl } from "@/lib/cache-headers";
import { SECURITY_HEADERS } from "@/lib/security-headers";

// Adds the security headers (lib/security-headers.ts) to every page and API
// response, plus cache headers from lib/cache-headers.ts: long-lived for
// content-named static files (font pieces, OG images) and public /
// Cloudflare-cacheable for the prerendered public pages. Dynamic pages
// (/draw, /result, /post, /admin, ...) and APIs get no cache header here
// and keep the framework default (private, no-store). Other static build
// files are excluded: they are served as assets and do not need a policy.
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  const pathname = request.nextUrl.pathname;
  const cacheControl = staticCacheControl(pathname) ?? pageCacheControl(pathname);
  if (cacheControl) response.headers.set("Cache-Control", cacheControl);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.svg|favicon.ico|icons/|manifest.webmanifest|sw.js).*)",
  ],
};
