// POST /api/admin/update — owner moderation actions (Step 2).
// Allowed only for localhost (dev) or a valid Cloudflare Access token (production).

import * as z from "zod/mini";
import { isAdminRequest } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { isVoiceStage, REPLY_MAX } from "@/lib/ugc";
import { clearSimilarCache } from "@/lib/ugc-server";

const Input = z.object({
  kind: z.enum(["voice", "post", "contact"]),
  id: z.number().check(z.int(), z.positive()),
  action: z.enum(["approve", "reject", "pending", "hide", "unhide", "clear_reports", "stage", "reply", "read", "unread", "delete"]),
  stage: z.optional(z.string()),
  reply: z.optional(z.string().check(z.maxLength(REPLY_MAX))),
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!(await isAdminRequest(request))) return json({ ok: false, error: "forbidden" }, 403);
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin) return json({ ok: false, error: "forbidden" }, 403);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const p = Input.safeParse(raw);
  if (!p.success) return json({ ok: false, error: "bad_request" }, 400);
  const { kind, id, action } = p.data;
  // Contact messages have their own small action set (read / unread / delete)
  const contactAction = action === "read" || action === "unread" || action === "delete";
  if ((kind === "contact") !== contactAction) return json({ ok: false, error: "bad_request" }, 400);
  const table = kind === "voice" ? "voices" : "posts";
  const now = Date.now();

  let sql: string;
  let args: (string | number)[];
  switch (action) {
    case "approve":
    case "reject":
    case "pending":
      // Posts with words of serious distress can never be made public
      sql = `UPDATE ${table} SET moderation = ?, reviewed_at = ? WHERE id = ?${kind === "post" && action === "approve" ? " AND care = 0" : ""}`;
      args = [action === "approve" ? "approved" : action === "reject" ? "rejected" : "pending", now, id];
      break;
    case "hide":
    case "unhide":
      sql = `UPDATE ${table} SET hidden = ? WHERE id = ?`;
      args = [action === "hide" ? 1 : 0, id];
      break;
    case "clear_reports":
      // Reports are kept as history; the counter starts again and the item is shown again
      sql = `UPDATE ${table} SET reports = 0, hidden = 0 WHERE id = ?`;
      args = [id];
      break;
    case "stage":
      if (kind !== "voice" || !p.data.stage || !isVoiceStage(p.data.stage)) return json({ ok: false, error: "bad_request" }, 400);
      sql = "UPDATE voices SET stage = ? WHERE id = ?";
      args = [p.data.stage, id];
      break;
    case "reply":
      sql = `UPDATE ${table} SET reply = ? WHERE id = ?`;
      args = [(p.data.reply ?? "").trim(), id];
      break;
    case "read":
    case "unread":
      sql = "UPDATE contacts SET status = ? WHERE id = ?";
      args = [action === "read" ? "read" : "new", id];
      break;
    case "delete":
      sql = "DELETE FROM contacts WHERE id = ?";
      args = [id];
      break;
  }

  try {
    const db = await getDb();
    const r = await db.prepare(sql).bind(...args).run();
    if (r.meta.changes !== 1) return json({ ok: false, error: "not_found" }, 404);
    if (kind === "voice") clearSimilarCache();
    return json({ ok: true });
  } catch (err) {
    console.error("admin update failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
