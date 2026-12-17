// POST /api/admin/login — the owner's door. The secret is compared
// timing-safely against the ADMIN_SECRET Worker secret; attempts are
// rate-limited per IP. On success a signed HttpOnly session cookie is set.
// The secret value is never logged or returned.

import * as z from "zod/mini";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  checkAdminSecret,
  createAdminSession,
  isLocalRequest,
} from "@/lib/admin-access";
import { adminSecret, isAdminConfigured } from "@/lib/admin";
import { serializeCookie } from "@/lib/cookies";
import { getDb } from "@/lib/db";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/ugc-server";

const Input = z.object({ secret: z.string().check(z.maxLength(256)) });

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "bad_request" }, 403);
  if (!isAdminConfigured()) return json({ ok: false, error: "not_configured" }, 503);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = Input.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: "bad_request" }, 400);

  try {
    const rate = await checkRateLimit(await getDb(), "admin-login", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
  } catch {
    // checkRateLimit fails open on its own; a DB error here must not lock the owner out
  }

  if (!(await checkAdminSecret(parsed.data.secret, adminSecret()))) {
    return json({ ok: false, error: "wrong_secret" }, 401);
  }
  const session = await createAdminSession(adminSecret()!);
  const secure = new URL(request.url).protocol === "https:" && !isLocalRequest(request.url);
  return json(
    { ok: true },
    200,
    { "Set-Cookie": serializeCookie(ADMIN_COOKIE, session, { maxAge: ADMIN_SESSION_MAX_AGE, secure }) },
  );
}
