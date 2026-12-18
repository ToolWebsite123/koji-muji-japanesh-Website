// POST /api/admin/logout — clears the admin session cookie.
// Without a valid session (or from another origin) this is a plain 404,
// like every other admin route: no hint that an admin exists.

import { ADMIN_COOKIE, adminNotFoundResponse } from "@/lib/admin-access";
import { isAdminRequest } from "@/lib/admin";
import { serializeCookie } from "@/lib/cookies";
import { sameOrigin } from "@/lib/ugc-server";

export async function POST(request: Request): Promise<Response> {
  if (!(await isAdminRequest(request)) || !sameOrigin(request)) return adminNotFoundResponse();
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Set-Cookie": serializeCookie(ADMIN_COOKIE, "", { maxAge: 0, secure: true, sameSite: "Strict" }),
    },
  });
}
