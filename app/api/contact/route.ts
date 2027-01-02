// POST /api/contact — saves an お問い合わせ message in D1 (PRD F8).
// The operator reads messages with a D1 query (see README / F8 notes).

import { env } from "cloudflare:workers";
import * as z from "zod/mini";
import { CONTACT_KINDS, CONTACT_LIMITS, isEmail } from "@/lib/contact";
import { getDb } from "@/lib/db";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { checkTurnstile } from "@/lib/turnstile";
import { maybeCleanupUgc, sameOrigin } from "@/lib/ugc-server";

const L = CONTACT_LIMITS;

const ContactInput = z.object({
  kind: z.enum(CONTACT_KINDS.map((k) => k.id) as [string, ...string[]]),
  name: z.string().check(z.maxLength(L.name)),
  email: z.string().check(z.maxLength(L.email)),
  message: z.string().check(z.maxLength(L.messageMax + 200)),
  agree: z.literal(true),
  token: z.string().check(z.maxLength(2048)), // Turnstile
  website: z.optional(z.string()), // honeypot: hidden from people, bots fill it in
});

export type ContactResponse = { ok: true } | { ok: false; error: "bad_request" | "forbidden" | "turnstile" | "server" };

function json(body: ContactResponse, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = ContactInput.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: "bad_request" }, 400);
  const d = parsed.data;

  // Bot filled the hidden field: answer "ok" but keep nothing
  if (d.website) return json({ ok: true });

  const name = d.name.trim();
  const email = d.email.trim();
  const message = d.message.trim();
  if ([...message].length < L.messageMin || [...message].length > L.messageMax) {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (email && !isEmail(email)) return json({ ok: false, error: "bad_request" }, 400);

  if (!(await checkTurnstile(request, d.token, env.TURNSTILE_SECRET))) return json({ ok: false, error: "turnstile" }, 400);

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "contact", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
    const now = Date.now();
    await db
      .prepare("INSERT INTO contacts (kind, name, email, message, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(d.kind, name, email, message, now)
      .run();
    await maybeCleanupUgc(db, now);
    return json({ ok: true });
  } catch (err) {
    console.error("contact failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
