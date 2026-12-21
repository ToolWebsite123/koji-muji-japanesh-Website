// 季節の恋みくじ: さくら (Mar 20–Apr 10), 七夕 (Jul 1–7), ハロウィン
// (Oct 25–31), クリスマス (Dec 20–25) and バレンタイン (Feb 1–14), JST.
// Messages are original and tagged for their season (data/season-fortunes.json,
// owner-approved 2026-12-17, like the main fortunes).
// Browser-safe: the page passes only the current season's messages to the client.

import type { Kikkyo } from "./kikkyo";

export type SeasonId = "sakura" | "tanabata" | "halloween" | "christmas" | "valentine";
export type SeasonMessage = { id: string; season: SeasonId; kikkyo: Kikkyo; text: string[]; next: string };

export const SEASONS: Record<
  SeasonId,
  { name: string; start: [number, number]; end: [number, number]; lead: string; eyebrow: string }
> = {
  sakura: { name: "さくら恋みくじ", start: [3, 20], end: [4, 10], lead: "桜の季節に、ことりが春の恋文を届けます。", eyebrow: "SAKURA" },
  tanabata: { name: "七夕恋みくじ", start: [7, 1], end: [7, 7], lead: "星空に願いをこめて、ことりが恋文を届けます。", eyebrow: "TANABATA" },
  halloween: { name: "ハロウィン恋みくじ", start: [10, 25], end: [10, 31], lead: "いたずらな夜に、ことりが特別な恋文を届けます。", eyebrow: "HALLOWEEN" },
  christmas: { name: "クリスマス恋みくじ", start: [12, 20], end: [12, 25], lead: "聖なる夜に、ことりが特別な恋文を届けます。", eyebrow: "MERRY CHRISTMAS" },
  valentine: { name: "バレンタイン恋みくじ", start: [2, 1], end: [2, 14], lead: "甘い季節の恋を、ことりがそっと応援します。", eyebrow: "HAPPY VALENTINE" },
};

export const SEASON_STORE = "koikoto:season:v1";

// Calendar order for the /season body table (exported so the page cannot drift)
export const SEASON_ORDER: SeasonId[] = ["valentine", "sakura", "tanabata", "halloween", "christmas"];

// Messages per season in data/season-fortunes.json (50 in total)
export const SEASON_MESSAGE_COUNT = 10;

// Kikkyo mix of each season's 10 messages: no 大凶 in the seasonal fortunes
// (exported so the /season body table renders the same mix the draw uses)
export const SEASON_KIKKYO_COUNTS: [Kikkyo, number][] = [
  ["daidaikichi", 1],
  ["daikichi", 2],
  ["chukichi", 2],
  ["shokichi", 2],
  ["kichi", 2],
  ["suekichi", 1],
];

function jstParts(nowMs: number) {
  const t = new Date(nowMs + 9 * 60 * 60 * 1000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

export function currentSeason(nowMs: number = Date.now()): SeasonId | null {
  const { m, d } = jstParts(nowMs);
  for (const [id, s] of Object.entries(SEASONS) as [SeasonId, (typeof SEASONS)[SeasonId]][]) {
    const v = m * 100 + d;
    if (v >= s.start[0] * 100 + s.start[1] && v <= s.end[0] * 100 + s.end[1]) return id;
  }
  return null;
}

// The next season to start (for the "coming soon" note), with days left
export function nextSeason(nowMs: number = Date.now()): { id: SeasonId; date: string; daysLeft: number } {
  const { y, m, d } = jstParts(nowMs);
  const today = Date.UTC(y, m - 1, d);
  const options = (Object.entries(SEASONS) as [SeasonId, (typeof SEASONS)[SeasonId]][]).map(([id, s]) => {
    let start = Date.UTC(y, s.start[0] - 1, s.start[1]);
    if (start < today) start = Date.UTC(y + 1, s.start[0] - 1, s.start[1]);
    return { id, start };
  });
  const next = options.sort((a, b) => a.start - b.start)[0];
  const dt = new Date(next.start);
  return {
    id: next.id,
    date: `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`,
    daysLeft: Math.round((next.start - today) / 86_400_000),
  };
}

export function seasonDateLabel(id: SeasonId): string {
  const s = SEASONS[id];
  return `${s.start[0]}月${s.start[1]}日〜${s.end[0]}月${s.end[1]}日`;
}

// One message per day per device: the index comes from the stored random number and the day
export function pickSeasonMessage(messages: SeasonMessage[], seed: number, day: string): SeasonMessage {
  let h = seed >>> 0;
  for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return messages[h % messages.length];
}

// /season title/H1/description (Group C item 20): the page is prerendered
// once and edge-cached, so a season-specific title baked into the static
// HTML would go stale (e.g. クリスマス占い still showing in February).
// The static HTML therefore carries the neutral 季節の恋みくじ wording
// below (all five seasons named, never wrong), and the browser adjusts
// the H1, document.title and meta description to the active season — or
// the next one out of season — after mount (app/season/SeasonHeader.tsx).
// Tradeoff: crawlers that do not render JS see the neutral title, not a
// season keyword first; a server-rendered season title would need a
// per-request render and lose the static cache, and a build-time one
// would be stale within weeks. Neutral-static + client-adjusted is the
// only option that is never wrong in cached HTML.
export const SEASON_LABEL: Record<SeasonId, string> = {
  sakura: "さくら占い",
  tanabata: "七夕占い",
  halloween: "ハロウィン占い",
  christmas: "クリスマス占い",
  valentine: "バレンタイン占い",
};

export const SEASON_NEUTRAL_TITLE = "季節の恋みくじ｜バレンタイン・さくら・七夕・ハロウィン・クリスマス｜恋ことみくじ";
export const SEASON_NEUTRAL_DESCRIPTION =
  "季節の恋みくじは、バレンタイン・さくら・七夕・ハロウィン・クリスマスの5つの期間だけ引ける無料の恋みくじです。登録不要で、結果はこの端末だけに保存されます。";

// The season the header should name today: the open one, else the next
export function seasonHeadline(nowMs: number = Date.now()): { id: SeasonId; active: boolean } {
  const current = currentSeason(nowMs);
  if (current) return { id: current, active: true };
  return { id: nextSeason(nowMs).id, active: false };
}

export function seasonTitle(id: SeasonId): string {
  return `${SEASON_LABEL[id]}｜季節の恋みくじ｜恋ことみくじ`;
}

export function seasonDescription(id: SeasonId, active: boolean): string {
  if (active) {
    return `${SEASON_LABEL[id]}は、${seasonDateLabel(id)}だけ引ける無料の${SEASONS[id].name}です。登録不要で、結果はこの端末だけに保存されます。`;
  }
  return `次は${SEASONS[id].name}。${seasonDateLabel(id)}に引ける無料の季節の恋みくじです。登録不要で、結果はこの端末だけに保存されます。`;
}
