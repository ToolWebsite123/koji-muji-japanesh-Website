// POST /api/admin/login — the owner's door (the one exception to the
// plain-404 rule for /api/admin/*, matching /admin/login).
// The password is compared timing-safely against the ADMIN_SECRET Worker
// secret. Five wrong tries per IP within 15 minutes block that IP for
// 15 minutes (lib/rate-limit.ts); during the block even the right
// password is refused. On success a signed session cookie is set:
// HttpOnly, Secure, SameSite=Strict, 7 days. The secret value is never
// logged or returned, and a missing/short ADMIN_SECRET fails closed
// with the same generic refusal as a wrong password.

import * as z from "zod/mini";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  adminNotFoundResponse,
  checkAdminSecret,
  createAdminSession,
} from "@/lib/admin-access";
import { adminSecret } from "@/lib/admin";
import { serializeCookie } from "@/lib/cookies";
import { getDb } from "@/lib/db";
import {
  checkAdminLoginBlock,
  clearAdminLoginFailures,
  rateLimitedResponse,
  recordAdminLoginFailure,
} from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/ugc-server";

const Input = z.object({ secret: z.string().check(z.maxLength(256)) });

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return adminNotFoundResponse();

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = Input.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: "bad_request" }, 400);

  let db: D1Database;
  try {
    db = await getDb();
    // Block check first: during a block the password is not even compared.
    // A database error fails closed rather than allowing unlimited guesses.
    const block = await checkAdminLoginBlock(db, request);
    if (!block.ok) return rateLimitedResponse(block.retryAfterSec);
  } catch (err) {
    console.error("admin login block check failed", err);
    return json({ ok: false, error: "server" }, 503);
  }

  if (!(await checkAdminSecret(parsed.data.secret, adminSecret()))) {
    try {
      await recordAdminLoginFailure(db, request);
    } catch (err) {
      console.error("admin login failure record failed", err);
    }
    return json({ ok: false, error: "wrong_secret" }, 401);
  }

  try {
    await clearAdminLoginFailures(db, request);
  } catch {
    // A leftover counter only matters if wrong tries follow; do not
    // refuse a correct login because the cleanup failed.
  }
  const session = await createAdminSession(adminSecret()!);
  return json(
    { ok: true },
    200,
    {
      "Set-Cookie": serializeCookie(ADMIN_COOKIE, session, {
        maxAge: ADMIN_SESSION_MAX_AGE,
        secure: true,
        sameSite: "Strict",
      }),
    },
  );
}
