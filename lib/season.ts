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
