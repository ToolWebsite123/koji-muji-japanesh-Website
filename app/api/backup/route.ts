// POST /api/backup — makes a history backup code (PRD F7).
// Body: { slugs: string[] } (this device's history). Only results that really
// exist are saved. Returns { ok, code: "K7M2P9QX", expires: "YYYY-MM-DD" }.

import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { BACKUP_ALPHABET, HISTORY_MAX } from "@/lib/history";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { isValidSlug } from "@/lib/results";
import { sameOrigin } from "@/lib/ugc-server";
import { jstDate } from "@/lib/time";

const BACKUP_DAYS = 30;

const BackupInput = z.object({
  slugs: z.array(z.string().check(z.maxLength(16))).check(z.minLength(1), z.maxLength(HISTORY_MAX)),
});

export type BackupResponse =
  | { ok: true; code: string; expires: string; count: number }
  | { ok: false; error: "bad_request" | "empty" | "server" };

function json(body: BackupResponse, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function randomCode(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => BACKUP_ALPHABET[b % BACKUP_ALPHABET.length]).join("");
}

type Row = { slug: string; draw_date: string; kikkyo: string; fortune_id: string; is_taian: number };

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "bad_request" }, 403);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = BackupInput.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: "bad_request" }, 400);
  const slugs = [...new Set(parsed.data.slugs.filter(isValidSlug))];
  if (slugs.length === 0) return json({ ok: false, error: "empty" }, 400);

  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "backup", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
    // One bound parameter for the whole list (D1 allows max 100 per query)
    const { results } = await db
      .prepare(
        "SELECT slug, draw_date, kikkyo, fortune_id, is_taian FROM draws WHERE slug IN (SELECT value FROM json_each(?))",
      )
      .bind(JSON.stringify(slugs))
      .all<Row>();
    if (results.length === 0) return json({ ok: false, error: "empty" }, 400);

    // Short keys keep the row small
    const entries = JSON.stringify(
      results.map((r) => ({ s: r.slug, d: r.draw_date, k: r.kikkyo, f: r.fortune_id, t: r.is_taian })),
    );
    const now = Date.now();
    const expiresAt = now + BACKUP_DAYS * 86_400_000;

    // A clash between two random codes is very unlikely; try again if it happens
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = randomCode();
      const [, insert] = await db.batch([
        db.prepare("DELETE FROM backups WHERE expires_at < ?").bind(now),
        db
          .prepare("INSERT OR IGNORE INTO backups (code, entries, created_at, expires_at) VALUES (?, ?, ?, ?)")
          .bind(code, entries, now, expiresAt),
      ]);
      if (insert.meta.changes === 1) {
        return json({ ok: true, code, expires: jstDate(expiresAt), count: results.length });
      }
    }
    return json({ ok: false, error: "server" }, 500);
  } catch (err) {
    console.error("backup failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
