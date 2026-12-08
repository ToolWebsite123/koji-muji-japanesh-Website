// GET /api/voice/similar?q=... — similar public ideas while typing (Step 3).

import { getDb } from "@/lib/db";
import { findSimilar } from "@/lib/similar";
import { stageLabel } from "@/lib/ugc";
import { json } from "@/lib/ugc-server";

type Row = { id: number; title: string; body: string; likes: number; stage: string };

export async function GET(request: Request): Promise<Response> {
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 60).trim();
  if (q.length < 2) return json({ ok: true, items: [] });
  try {
    const db = await getDb();
    const { results } = await db
      .prepare(
        "SELECT id, title, body, likes, stage FROM voices WHERE moderation = 'approved' AND hidden = 0 ORDER BY likes DESC, created_at DESC LIMIT 500",
      )
      .all<Row>();
    const items = findSimilar(q, results).map((r) => ({ id: r.id, title: r.title, likes: r.likes, stage: stageLabel(r.stage) }));
    return json({ ok: true, items });
  } catch (err) {
    console.error("voice similar failed", err);
    return json({ ok: false, error: "server" }, 500);
  }
}
