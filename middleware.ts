import { NextResponse, type NextRequest } from "next/server";
import { SECURITY_HEADERS } from "@/lib/security-headers";

// Adds the security headers (lib/security-headers.ts) to every page and API
// response. Static build files are excluded: they are served as assets and
// do not need a document policy.
export function middleware(_request: NextRequest) {
  const response = NextResponse.next();
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.svg|icons/|fonts/|og/|manifest.webmanifest|sw.js).*)"],
};
