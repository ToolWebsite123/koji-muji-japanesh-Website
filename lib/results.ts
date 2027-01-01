// Reading saved draws for the result page (F5) and "already drew today" checks.
// Server only (uses D1 and the cookie secret).

import { env } from "cloudflare:workers";
import { DRAW_COOKIE, verifyCookie } from "./cookies";
import { getDb } from "./db";
import { type Fortune, getFortune } from "./fortunes";
import type { Kikkyo } from "./kikkyo";
import { HONORIFICS, LOVE_STATUSES, SECRET } from "./profile";
import { fortuneDay } from "./time";

export type DrawView = {
  slug: string;
  fortune: Fortune;
  kikkyo: Kikkyo;
  day: string;
  nickname: string;
  honorific: string;
  status: string;
  blur: boolean;
  isTaian: boolean;
  reaction: "hit" | "miss" | null;
  userKey: string | null; // server only: never send to the browser
};

const SLUG_RE = /^[a-z0-9]{10}$/;

export function isValidSlug(slug: string): boolean {
  return SLUG_RE.test(slug);
}

type Row = {
  slug: string;
  fortune_id: string;
  kikkyo: Kikkyo;
  draw_date: string;
  nickname: string;
  honorific: string;
  status: string;
  blur: number;
  is_taian: number;
  reaction: string | null;
  user_key: string | null;
};

export async function getDraw(slug: string): Promise<DrawView | null> {
  if (!isValidSlug(slug)) return null;
  const db = await getDb();
  const row = await db
    .prepare(
      "SELECT slug, fortune_id, kikkyo, draw_date, nickname, honorific, status, blur, is_taian, reaction, user_key FROM draws WHERE slug = ?",
    )
    .bind(slug)
    .first<Row>();
  if (!row) return null;
  let fortune = getFortune(row.fortune_id);
  if (!fortune && /^u\d+$/.test(row.fortune_id)) {
    // Adopted みんなの恋ことば (Phase E): owner-approved + in_pool only at
    // draw time; the result stays readable even if later removed from pool.
    const u = await db
      .prepare("SELECT id, body, nickname, level FROM user_fortunes WHERE id = ?")
      .bind(Number(row.fortune_id.slice(1)))
      .first<{ id: number; body: string; nickname: string; level: Kikkyo }>();
    if (u) {
      fortune = {
        id: `u${u.id}`,
        kikkyo: u.level,
        text: u.body.split("\n").filter(Boolean).slice(0, 3),
        kaisetsu: ["みんなの恋ことばから届いた言葉です。", u.nickname ? `${u.nickname}さんが投稿し、運営が確認して採用しました。` : "投稿された言葉を、運営が確認して採用しました。"],
        action_tip: "この言葉を、今日いちど声に出して読んでみる",
        next_step: "心に残った一文を、恋日記に書き留める",
        lucky_color: "さくら色",
        lucky_time: "12時台",
        tags: {},
        author: "minna",
      };
    }
  }
  if (!fortune) return null; // fortune was removed from the data
  return {
    slug: row.slug,
    fortune,
    kikkyo: row.kikkyo,
    day: row.draw_date,
    nickname: row.nickname,
    honorific: row.honorific,
    status: row.status,
    blur: row.blur === 1,
    isTaian: row.is_taian === 1,
    reaction: row.reaction === "hit" || row.reaction === "miss" ? row.reaction : null,
    userKey: row.user_key,
  };
}

// Slug in this visitor's signed cookie, or null
export async function getCookieDraw(cookieValue: string | undefined) {
  const secret = env.COOKIE_SECRET;
  if (!secret) return null;
  return verifyCookie(cookieValue, secret);
}

// Slug of today's draw for this visitor, if it still exists in the database.
// Checks the draw cookie first, then the user key (G1: works even if the
// draw cookie was lost, and across devices once logged in).
export async function getTodaySlug(cookieValue: string | undefined, viewerKey: string | null): Promise<string | null> {
  const day = fortuneDay();
  const db = await getDb();
  const c = await getCookieDraw(cookieValue);
  if (c && c.d === day && isValidSlug(c.s)) {
    const row = await db.prepare("SELECT 1 AS ok FROM draws WHERE slug = ?").bind(c.s).first();
    if (row) return c.s;
  }
  if (!viewerKey) return null;
  const row = await db
    .prepare("SELECT slug FROM draws WHERE user_key = ? AND draw_date = ?")
    .bind(viewerKey, day)
    .first<{ slug: string }>();
  return row?.slug ?? null;
}

// The person who drew this fortune: same draw cookie, or same user key
export async function isDrawOwner(
  draw: { slug: string; userKey: string | null },
  cookieValue: string | undefined,
  viewerKey: string | null,
): Promise<boolean> {
  if (viewerKey && draw.userKey === viewerKey) return true;
  return (await getCookieDraw(cookieValue))?.s === draw.slug;
}

export { DRAW_COOKIE };

// "ゆいちゃん" / "あなた"
export function displayName(nickname: string, honorific: string): string {
  if (!nickname) return "あなた";
  const h = honorific === SECRET ? "さん" : honorific === "none" ? "" : HONORIFICS.find((o) => o.id === honorific)?.label;
  return `${nickname}${h ?? "さん"}`;
}

export function statusLabel(status: string): string | null {
  if (status === SECRET) return null;
  return LOVE_STATUSES.find((o) => o.id === status)?.label ?? null;
}
