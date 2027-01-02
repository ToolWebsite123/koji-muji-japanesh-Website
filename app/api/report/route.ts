// POST /api/report — report a public voice, post, kotoba or ema (Steps 3–4).
// One report per device per item. At 3 reports the item hides itself until the owner checks it.

import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { invalidatePostListCache } from "@/lib/post-list";
import { invalidateVoiceListCache } from "@/lib/voice-list";
import { REPORT_REASONS_KOTOBA, REPORTS_TO_HIDE } from "@/lib/ugc";
import { invalidateUserFortuneCache } from "@/lib/user-fortune-list";
import { deviceKey, json, sameOrigin } from "@/lib/ugc-server";

const Input = z.object({
  kind: z.enum(["voice", "post", "kotoba", "ema"]),
  id: z.number().check(z.int(), z.positive()),
  reason: z.enum(REPORT_REASONS_KOTOBA.map((r) => r.id) as [string, ...string[]]),
});

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const p = Input.safeParse(raw);
  if (!p.success) return json({ ok: false, error: "bad_request" }, 400);
  const device = await deviceKey(request);
  if (!device) return json({ ok: false, error: "server" }, 500);
  const { kind, id, reason } = p.data;
  if (reason === "copyright" && kind !== "kotoba") return json({ ok: false, error: "bad_request" }, 400);
  const table =
    kind === "voice" ? "voices" : kind === "kotoba" ? "user_fortunes" : kind === "ema" ? "ema_wishes" : "posts";

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "report", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec, device.setCookie);
    const item = await db.prepare(`SELECT id FROM ${table} WHERE id = ? AND moderation = 'approved'`).bind(id).first();
    if (!item) return json({ ok: false, error: "not_found" }, 404, device.setCookie);
    const added = await db
      .prepare("INSERT OR IGNORE INTO reports (kind, item_id, device_key, reason, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(kind, id, device.key, reason, Date.now())
      .run();
    if (added.meta.changes === 1) {
      await db
        .prepare(`UPDATE ${table} SET reports = reports + 1, hidden = CASE WHEN reports + 1 >= ? THEN 1 ELSE hidden END WHERE id = ?`)
        .bind(REPORTS_TO_HIDE, id)
        .run();
      // A report can auto-hide the item; drop it from the cached list too
      // (ema has no in-memory list cache: GET /api/ema is max-age=60 only)
      if (kind === "post") invalidatePostListCache();
      if (kind === "voice") invalidateVoiceListCache();
      if (kind === "kotoba") invalidateUserFortuneCache();
    }
    return json({ ok: true }, 200, device.setCookie);
  } catch (err) {
    console.error("report failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
