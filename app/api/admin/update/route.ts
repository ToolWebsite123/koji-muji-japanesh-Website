// POST /api/admin/update — owner moderation actions.
// Allowed only with a valid admin session cookie (ADMIN_SECRET login)
// from the same origin; anything else gets a plain 404, no hint.
// Button mapping: 公開 = approve (also unhides), 非公開 = hide,
// 削除 = delete (voices/posts also drop their likes and reports).

import * as z from "zod/mini";
import { adminNotFoundResponse } from "@/lib/admin-access";
import { isAdminRequest } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { invalidatePostListCache } from "@/lib/post-list";
import { invalidateVoiceListCache } from "@/lib/voice-list";
import { invalidateUserFortuneCache } from "@/lib/user-fortune-list";
import { isVoiceStage, REPLY_MAX } from "@/lib/ugc";
import { clearSimilarCache } from "@/lib/ugc-server";

const Input = z.object({
  kind: z.enum(["voice", "post", "kotoba", "contact", "ema"]),
  id: z.number().check(z.int(), z.positive()),
  action: z.enum(["approve", "reject", "pending", "hide", "unhide", "clear_reports", "stage", "reply", "read", "unread", "delete", "clear_nickname", "pool_on", "pool_off"]),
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
  if (!(await isAdminRequest(request))) return adminNotFoundResponse();
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin) return adminNotFoundResponse();

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const p = Input.safeParse(raw);
  if (!p.success) return json({ ok: false, error: "bad_request" }, 400);
  const { kind, id, action } = p.data;
  // Contact messages have their own small action set (read / unread / delete);
  // delete is the one action every kind shares.
  const contactOnly = action === "read" || action === "unread";
  const ugcOnly = !contactOnly && action !== "delete";
  if ((kind === "contact" && ugcOnly) || (kind !== "contact" && contactOnly)) {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const table = kind === "voice" ? "voices" : kind === "kotoba" ? "user_fortunes" : kind === "ema" ? "ema_wishes" : "posts";
  const now = Date.now();

  let sql: string;
  let args: (string | number)[];
  switch (action) {
    case "approve":
    case "reject":
    case "pending":
      // 公開 also unhides, so one tap always makes the item public.
      // Posts with words of serious distress can never be made public.
      sql = `UPDATE ${table} SET moderation = ?, reviewed_at = ?${action === "approve" ? ", hidden = 0" : ""} WHERE id = ?${(kind === "post" || kind === "kotoba" || kind === "ema") && action === "approve" ? " AND care = 0" : ""}`;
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
      if (kind === "kotoba" || kind === "ema") return json({ ok: false, error: "bad_request" }, 400);
      sql = `UPDATE ${table} SET reply = ? WHERE id = ?`;
      args = [(p.data.reply ?? "").trim(), id];
      break;
    case "clear_nickname":
      // Message is fine but the nickname looks like a real name/school:
      // clear only the nickname, never edit the user's words.
      if (kind !== "kotoba") return json({ ok: false, error: "bad_request" }, 400);
      sql = "UPDATE user_fortunes SET nickname = '' WHERE id = ?";
      args = [id];
      break;
    case "pool_on":
    case "pool_off":
      if (kind !== "kotoba") return json({ ok: false, error: "bad_request" }, 400);
      sql = action === "pool_on"
        ? "UPDATE user_fortunes SET in_pool = 1 WHERE id = ? AND moderation = 'approved' AND hidden = 0 AND care = 0"
        : "UPDATE user_fortunes SET in_pool = 0 WHERE id = ?";
      args = [id];
      break;
    case "read":
    case "unread":
      // read_at starts the privacy-policy retention clock (deleted within
      // 1 year after handling ends, lib/retention.ts); unread clears it.
      sql =
        action === "read"
          ? "UPDATE contacts SET status = 'read', read_at = ? WHERE id = ?"
          : "UPDATE contacts SET status = 'new', read_at = NULL WHERE id = ?";
      args = action === "read" ? [now, id] : [id];
      break;
    case "delete":
      sql = kind === "contact" ? "DELETE FROM contacts WHERE id = ?" : `DELETE FROM ${table} WHERE id = ?`;
      args = [id];
      break;
  }

  try {
    const db = await getDb();
    let changes: number;
    if (action === "delete" && kind !== "contact") {
      // Remove the item with its likes and reports, so nothing is orphaned
      // (user fortunes have no likes table, only reports)
      const likeTable = kind === "voice" ? "voice_likes" : "post_likes";
      const idColumn = kind === "voice" ? "voice_id" : "post_id";
      const results = await db.batch([
        db.prepare(sql).bind(...args),
        ...(kind === "kotoba" || kind === "ema" ? [] : [db.prepare(`DELETE FROM ${likeTable} WHERE ${idColumn} = ?`).bind(id)]),
        db.prepare("DELETE FROM reports WHERE kind = ? AND item_id = ?").bind(kind, id),
      ]);
      changes = results[0].meta.changes;
    } else {
      changes = (await db.prepare(sql).bind(...args).run()).meta.changes;
    }
    if (changes !== 1) return json({ ok: false, error: "not_found" }, 404);
    if (kind === "voice") clearSimilarCache();
    // 公開 / 非公開 / 削除 / 返信 / 段階: the public lists follow at once
    // instead of waiting out their 60 s cache (lib/post-list.ts, lib/voice-list.ts)
    if (kind === "post") invalidatePostListCache();
    if (kind === "voice") invalidateVoiceListCache();
    if (kind === "kotoba") invalidateUserFortuneCache();
    return json({ ok: true });
  } catch (err) {
    console.error("admin update failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
