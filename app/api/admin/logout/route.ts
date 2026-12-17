// POST /api/admin/logout — clears the admin session cookie.

import { ADMIN_COOKIE } from "@/lib/admin-access";
import { serializeCookie } from "@/lib/cookies";
import { sameOrigin } from "@/lib/ugc-server";

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) {
    return new Response(JSON.stringify({ ok: false, error: "bad_request" }), {
      status: 403,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Set-Cookie": serializeCookie(ADMIN_COOKIE, "", { maxAge: 0, secure: new URL(request.url).protocol === "https:" }),
    },
  });
}
