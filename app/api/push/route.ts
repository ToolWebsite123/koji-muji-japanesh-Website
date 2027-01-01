import { env } from "cloudflare:workers";
import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { json, maybeCleanupUgc, sameOrigin } from "@/lib/ugc-server";

// Web Push opt-in storage. Sending needs VAPID keys set by the owner
// (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY secrets); without them this
// endpoint honestly reports not configured and stores nothing.
const Input = z.object({
  endpoint: z.string().check(z.maxLength(1000)),
  keys: z.object({ p256dh: z.string().check(z.maxLength(300)), auth: z.string().check(z.maxLength(100)) }),
  hour: z.number(),
});

export async function GET(): Promise<Response> {
  const key = (env as unknown as Record<string, string | undefined>).VAPID_PUBLIC_KEY;
  return json({ ok: true, configured: Boolean(key), publicKey: key ?? null });
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  const e = env as unknown as Record<string, string | undefined>;
  if (!e.VAPID_PUBLIC_KEY || !e.VAPID_PRIVATE_KEY) return json({ ok: false, error: "not_configured" }, 503);
  let raw: unknown;
  try { raw = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  const p = Input.safeParse(raw);
  if (!p.success) return json({ ok: false, error: "bad_request" }, 400);
  // Morning only: never night reminders (teen-safe rule)
  const hour = Math.min(10, Math.max(5, Math.floor(p.data.hour)));
  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "push", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
    const now = Date.now();
    // updated_at is the retention clock (lib/retention.ts): re-registering
    // or the client's periodic refresh keeps a live subscription alive.
    await db.prepare("INSERT INTO push_subscriptions (endpoint,p256dh,auth,hour,created_at,updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh, auth=excluded.auth, hour=excluded.hour, updated_at=excluded.updated_at")
      .bind(p.data.endpoint, p.data.keys.p256dh, p.data.keys.auth, hour, now, now).run();
    await maybeCleanupUgc(db, now);
    return json({ ok: true, hour });
  } catch {
    return json({ ok: false, error: "server" }, 500);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  let raw: unknown;
  try { raw = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  const endpoint = (raw as { endpoint?: unknown })?.endpoint;
  if (typeof endpoint !== "string") return json({ ok: false, error: "bad_request" }, 400);
  try {
    const db = await getDb();
    await db.prepare("DELETE FROM push_subscriptions WHERE endpoint=?").bind(endpoint).run();
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: "server" }, 500);
  }
}
