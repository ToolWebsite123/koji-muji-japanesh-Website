import { NextResponse, type NextRequest } from "next/server";
import { staticCacheControl } from "@/lib/cache-headers";
import { SECURITY_HEADERS } from "@/lib/security-headers";

// Adds the security headers (lib/security-headers.ts) to every page and API
// response, plus long cache headers for content-named static files
// (lib/cache-headers.ts: font pieces, OG images). Other static build files
// are excluded: they are served as assets and do not need a document policy.
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  const cacheControl = staticCacheControl(request.nextUrl.pathname);
  if (cacheControl) response.headers.set("Cache-Control", cacheControl);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.svg|icons/|manifest.webmanifest|sw.js).*)",
  ],
};
