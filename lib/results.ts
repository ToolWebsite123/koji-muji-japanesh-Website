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
};

export async function getDraw(slug: string): Promise<DrawView | null> {
  if (!isValidSlug(slug)) return null;
  const db = await getDb();
  const row = await db
    .prepare(
      "SELECT slug, fortune_id, kikkyo, draw_date, nickname, honorific, status, blur, is_taian, reaction FROM draws WHERE slug = ?",
    )
    .bind(slug)
    .first<Row>();
  if (!row) return null;
  const fortune = getFortune(row.fortune_id);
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
  };
}

// Slug in this visitor's signed cookie, or null
export async function getCookieDraw(cookieValue: string | undefined) {
  const secret = env.COOKIE_SECRET;
  if (!secret) return null;
  return verifyCookie(cookieValue, secret);
}

// Slug of today's draw for this visitor, if it still exists in the database
export async function getTodaySlug(cookieValue: string | undefined): Promise<string | null> {
  const c = await getCookieDraw(cookieValue);
  if (!c || c.d !== fortuneDay() || !isValidSlug(c.s)) return null;
  const db = await getDb();
  const row = await db.prepare("SELECT 1 AS ok FROM draws WHERE slug = ?").bind(c.s).first();
  return row ? c.s : null;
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
