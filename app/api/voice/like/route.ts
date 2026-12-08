// POST /api/voice/like — 「わたしも欲しい」: one per device, tap again to undo (Step 3).

import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { deviceKey, json, sameOrigin } from "@/lib/ugc-server";

const Input = z.object({ id: z.number().check(z.int(), z.positive()) });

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
  const id = p.data.id;

  try {
    const db = await getDb();
    const item = await db
      .prepare("SELECT id FROM voices WHERE id = ? AND moderation = 'approved' AND hidden = 0")
      .bind(id)
      .first();
    if (!item) return json({ ok: false, error: "not_found" }, 404, device.setCookie);

    const added = await db
      .prepare("INSERT OR IGNORE INTO voice_likes (voice_id, device_key, created_at) VALUES (?, ?, ?)")
      .bind(id, device.key, Date.now())
      .run();
    const liked = added.meta.changes === 1;
    if (!liked) {
      await db.prepare("DELETE FROM voice_likes WHERE voice_id = ? AND device_key = ?").bind(id, device.key).run();
    }
    const row = await db
      .prepare("UPDATE voices SET likes = (SELECT COUNT(*) FROM voice_likes WHERE voice_id = ?) WHERE id = ? RETURNING likes")
      .bind(id, id)
      .first<{ likes: number }>();
    return json({ ok: true, liked, likes: row?.likes ?? 0 }, 200, device.setCookie);
  } catch (err) {
    console.error("voice like failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
