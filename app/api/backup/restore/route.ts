// POST /api/backup/restore — returns the history saved under a backup code (PRD F7).
// Body: { code: "K7M2-P9QX" }. The browser merges the entries into its own history.

import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { getFortune } from "@/lib/fortunes";
import { type HistoryEntry, isHistoryEntry, normalizeBackupCode } from "@/lib/history";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/ugc-server";

const RestoreInput = z.object({ code: z.string().check(z.maxLength(20)) });

export type RestoreResponse =
  | { ok: true; entries: HistoryEntry[] }
  | { ok: false; error: "bad_request" | "not_found" | "server" };

function json(body: RestoreResponse, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

type Saved = { s: string; d: string; k: string; f: string; t: number };

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "bad_request" }, 403);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const parsed = RestoreInput.safeParse(raw);
  const code = parsed.success ? normalizeBackupCode(parsed.data.code) : null;
  if (!code) return json({ ok: false, error: "bad_request" }, 400);

  try {
    const db = await getDb();
    // Tight limit: backup codes must not be brute-forced
    const rate = await checkRateLimit(db, "restore", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
    const row = await db
      .prepare("SELECT entries FROM backups WHERE code = ? AND expires_at > ?")
      .bind(code, Date.now())
      .first<{ entries: string }>();
    if (!row) return json({ ok: false, error: "not_found" }, 404);

    const saved = JSON.parse(row.entries) as Saved[];
    const entries = saved
      .map((e) => {
        const fortune = getFortune(e.f);
        return { slug: e.s, day: e.d, kikkyo: e.k, lines: fortune?.text ?? [], taian: e.t === 1, ...(fortune ? { fid: fortune.id } : {}) };
      })
      .filter(isHistoryEntry);
    return json({ ok: true, entries });
  } catch (err) {
    console.error("restore failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
