// 新年恋みくじ: one special love fortune per year per device, with 12 short monthly tips.
// The server sends a small pool of existing messages for the year (same for everyone);
// the device draws from it with its own random seed and keeps the result in localStorage.
// No account, no server storage. Month themes are original text; the tips reuse messages
// from data/fortunes.json.

// Browser-safe: no import of the full fortune list (the server passes it to shinnenPool).
import type { Fortune } from "./fortunes";
import type { Kikkyo } from "./kikkyo";

export const SHINNEN_STORE = "koikoto:shinnen:v1";

// JST calendar parts
function jst(nowMs: number): { y: number; m: number; d: number } {
  const t = new Date(nowMs + 9 * 60 * 60 * 1000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

// December already belongs to the coming year's 新年みくじ
export function shinnenYear(nowMs: number = Date.now()): number {
  const { y, m } = jst(nowMs);
  return m === 12 ? y + 1 : y;
}

// Home banner: Dec 15 – Jan 31 (JST)
export function isShinnenSeason(nowMs: number = Date.now()): boolean {
  const { m, d } = jst(nowMs);
  return (m === 12 && d >= 15) || m === 1;
}

// The year to show on the home banner, or null outside the season
export function shinnenBannerYear(nowMs: number = Date.now()): number | null {
  return isShinnenSeason(nowMs) ? shinnenYear(nowMs) : null;
}

// Small seeded random generator (mulberry32): same seed → same result on every device
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type ShinnenMessage = { id: string; kikkyo: Kikkyo; text: string[]; next: string; tip: string };
export type ShinnenPool = { year: number; main: ShinnenMessage[]; tips: ShinnenMessage[] };

const toMessage = (f: Fortune): ShinnenMessage => ({ id: f.id, kikkyo: f.kikkyo, text: f.text, next: f.next_step, tip: f.action_tip });

// Pool for one year: up to 8 messages per level for the main fortune, 48 messages for monthly tips.
// Seeded by the year, so it is the same on every request (and cacheable).
export function shinnenPool(year: number, fortunes: readonly Fortune[]): ShinnenPool {
  const rand = rng(year * 7919);
  const all = shuffled(fortunes, rand);
  const perLevel = new Map<Kikkyo, number>();
  const main: ShinnenMessage[] = [];
  for (const f of all) {
    const n = perLevel.get(f.kikkyo) ?? 0;
    if (n < 8) {
      main.push(toMessage(f));
      perLevel.set(f.kikkyo, n + 1);
    }
  }
  const used = new Set(main.map((m) => m.id));
  const tips = all.filter((f) => !used.has(f.id)).slice(0, 48).map(toMessage);
  return { year, main, tips };
}

// New Year is a happy start: good levels come more often, 大凶 rarely (and it stays kind).
// Exported so the /shinnen body table renders the same odds the draw uses.
export const SHINNEN_WEIGHTS: [Kikkyo, number][] = [
  ["daidaikichi", 6],
  ["daikichi", 26],
  ["chukichi", 24],
  ["shokichi", 14],
  ["kichi", 14],
  ["suekichi", 11],
  ["daikyo", 5],
];

// 12 months split into ◎追い風 / ○おだやか / △ひと休み (exported for the page body)
export const SHINNEN_BEST_MONTHS = 3;
export const SHINNEN_REST_MONTHS = 2;

export type MonthMark = "best" | "calm" | "rest";
export const MONTH_MARK: Record<MonthMark, { sign: string; label: string }> = {
  best: { sign: "◎", label: "追い風" },
  calm: { sign: "○", label: "おだやか" },
  rest: { sign: "△", label: "ひと休み" },
};

// Original month themes (seasonal events in Japan)
export const MONTH_THEME: string[] = [
  "新しい年のはじまり。恋の目標を、ひとつだけ決めてみて。",
  "バレンタインの月。気持ちを形にするチャンスです。",
  "別れと出会いの季節。「ありがとう」が縁をつなぎます。",
  "新しい環境に、新しい出会いの予感。",
  "連休は、ゆっくり話せる時間をつくってみて。",
  "雨の日は、やさしいメッセージがよく届きます。",
  "七夕の月。願いごとを、言葉にしてみて。",
  "夏祭りや花火に、恋のきっかけがかくれています。",
  "少し落ち着く月。自分みがきにぴったりです。",
  "秋の夜長は、本音を話しやすい時間。",
  "あたたかい飲みものと、あたたかい言葉を。",
  "一年のしめくくり。感謝を伝える月です。",
];

export type ShinnenMonth = { month: number; mark: MonthMark; theme: string; tip: string };
export type ShinnenResult = { year: number; main: ShinnenMessage; months: ShinnenMonth[]; bestMonths: number[] };

const GOOD: Kikkyo[] = ["daidaikichi", "daikichi", "chukichi"];

export function drawShinnen(pool: ShinnenPool, seed: number): ShinnenResult {
  const rand = rng(seed);
  // 1. Level by weight, then one message of that level (fallback: any message)
  let r = rand() * SHINNEN_WEIGHTS.reduce((n, [, w]) => n + w, 0);
  let level: Kikkyo = "kichi";
  for (const [k, w] of SHINNEN_WEIGHTS) {
    if ((r -= w) < 0) {
      level = k;
      break;
    }
  }
  const choices = pool.main.filter((m) => m.kikkyo === level);
  const list = choices.length ? choices : pool.main;
  const main = list[Math.floor(rand() * list.length)];

  // 2. Month scores: a good main level lifts every month a little
  const lift = GOOD.includes(main.kikkyo) ? 0.12 : 0;
  const scores = Array.from({ length: 12 }, () => rand() + lift);
  const ranked = scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
  const best = ranked.slice(0, SHINNEN_BEST_MONTHS).map((x) => x.i);
  const rest = ranked.slice(-SHINNEN_REST_MONTHS).map((x) => x.i);

  // 3. One tip per month, from different messages: bright tips for ◎, gentle next steps for △
  const tips = shuffled(pool.tips, rand);
  const months: ShinnenMonth[] = scores.map((_, i) => {
    const mark: MonthMark = best.includes(i) ? "best" : rest.includes(i) ? "rest" : "calm";
    const t = tips[i % Math.max(tips.length, 1)];
    return { month: i + 1, mark, theme: MONTH_THEME[i], tip: t ? (mark === "best" ? t.tip : t.next) : "" };
  });
  return { year: pool.year, main, months, bestMonths: [...best].sort((a, b) => a - b).map((i) => i + 1) };
}

export type ShinnenSaved = { year: number; seed: number };

export function parseShinnenSaved(raw: string | null): ShinnenSaved | null {
  try {
    const v = JSON.parse(raw ?? "null") as Partial<ShinnenSaved> | null;
    return v && Number.isInteger(v.year) && Number.isInteger(v.seed) ? { year: v.year!, seed: v.seed! } : null;
  } catch {
    return null;
  }
}
