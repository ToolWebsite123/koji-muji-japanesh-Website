import { env } from "cloudflare:workers";
import * as z from "zod/mini";
import { getDb } from "@/lib/db";
import { checkEma, EMA_PER_DAY, normalizeEma } from "@/lib/ema";
import { checkNickname } from "@/lib/ng-words";
import { NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { checkRateLimit, rateLimitedResponse } from "@/lib/rate-limit";
import { fortuneDayStartMs } from "@/lib/time";
import { checkTurnstile } from "@/lib/turnstile";
import { checkUgcText, needsCare } from "@/lib/ugc-check";
import { deviceKey, json, maybeCleanupUgc, sameOrigin } from "@/lib/ugc-server";

const Input = z.object({
  body: z.string().check(z.maxLength(1000)),
  nickname: z.optional(z.string().check(z.maxLength(NICKNAME_INPUT_MAX_LENGTH))),
  agree: z.boolean(),
  token: z.string(),
});

export async function GET(): Promise<Response> {
  try {
    const db = await getDb();
    const { results } = await db
      .prepare("SELECT id, body, nickname, created_at FROM ema_wishes WHERE moderation='approved' AND hidden=0 AND care=0 ORDER BY created_at DESC LIMIT 60")
      .all();
    return new Response(JSON.stringify({ ok: true, items: results }), {
      headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60, s-maxage=60" },
    });
  } catch {
    return json({ ok: false, error: "server" }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  let raw: unknown;
  try { raw = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  const p = Input.safeParse(raw);
  if (!p.success || !p.data.agree) return json({ ok: false, error: "bad_request" }, 400);
  const body = normalizeEma(p.data.body);
  const nickname = (p.data.nickname ?? "").trim();
  const err = checkEma(body);
  if (err) return json({ ok: false, error: err }, 400);
  if (checkNickname(nickname)) return json({ ok: false, error: "nickname" }, 400);
  const care = needsCare(body);
  if (!care) {
    const e = checkUgcText(body);
    if (e) return json({ ok: false, error: e }, 400);
  }
  if (!(await checkTurnstile(request, p.data.token, env.TURNSTILE_SECRET))) return json({ ok: false, error: "turnstile" }, 400);
  const device = await deviceKey(request);
  if (!device) return json({ ok: false, error: "server" }, 500);
  try {
    const db = await getDb();
    const rate = await checkRateLimit(db, "ema", request);
    if (!rate.ok) return rateLimitedResponse(rate.retryAfterSec);
    const since = fortuneDayStartMs();
    const count = await db.prepare("SELECT COUNT(*) AS n FROM ema_wishes WHERE device_key=? AND created_at>=?").bind(device.key, since).first<{ n: number }>();
    if ((count?.n ?? 0) >= EMA_PER_DAY) return json({ ok: false, error: "daily_limit" }, 429);
    const now = Date.now();
    await db.prepare("INSERT INTO ema_wishes (body,nickname,hidden,care,device_key,created_at) VALUES (?,?,?,?,?,?)")
      .bind(body, nickname, care ? 1 : 0, care ? 1 : 0, device.key, now).run();
    await maybeCleanupUgc(db, now);
    return json({ ok: true, care }, 200, device.setCookie);
  } catch {
    return json({ ok: false, error: "server" }, 500);
  }
}
