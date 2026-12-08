// Streaks and badges (PRD G5). Pure functions over the local progress store.
// A missed day can be covered by one "お休みチケット" (streak freeze) per month.

import type { Progress } from "./progress";
import { addDays, daysBetween } from "./time";

// If the user missed exactly one day before `day`, use this month's freeze
// for the missed day (only one per calendar month of the missed day).
export function applyFreeze(p: Progress, day: string): Progress {
  const before = p.days.filter((d) => d < day);
  const prev = before[before.length - 1];
  if (!prev || daysBetween(prev, day) !== 2) return p;
  const missed = addDays(day, -1);
  if (p.freezes.includes(missed) || !freezeAvailable(p, missed)) return p;
  return { ...p, freezes: [...p.freezes, missed].toSorted() };
}

// True if no freeze was used yet in the month of `day`
export function freezeAvailable(p: Progress, day: string): boolean {
  const month = day.slice(0, 7);
  return !p.freezes.some((f) => f.startsWith(month));
}

export type StreakInfo = {
  current: number; // draw days in the chain ending today (or yesterday, if today is not drawn yet)
  best: number;
  drewToday: boolean;
};

export function streakInfo(p: Progress, today: string): StreakInfo {
  const drawn = new Set(p.days);
  const covered = new Set([...p.days, ...p.freezes]);

  // Current: start today, or yesterday if today is not drawn yet
  let current = 0;
  let d = drawn.has(today) ? today : addDays(today, -1);
  while (covered.has(d)) {
    if (drawn.has(d)) current++;
    d = addDays(d, -1);
  }

  // Best: longest chain anywhere (freezes join chains but are not counted)
  let best = 0;
  let run = 0;
  let last: string | null = null;
  for (const day of [...covered].toSorted()) {
    run = last && daysBetween(last, day) === 1 ? run : 0;
    if (drawn.has(day)) run++;
    best = Math.max(best, run);
    last = day;
  }
  return { current, best: Math.max(best, current), drewToday: drawn.has(today) };
}

// --- Badges ---

export type BadgeId =
  | "first"
  | "streak3"
  | "streak7"
  | "streak30"
  | "daidaikichi"
  | "collect10"
  | "collect30"
  | "hatsumode"
  | "valentine"
  | "whiteday"
  | "tanabata"
  | "christmas";

export type Badge = { id: BadgeId; name: string; hint: string; seasonal?: boolean };

// "MM-DD" ranges for season badges (G11 events use the same days)
const SEASON_DAYS: Partial<Record<BadgeId, [string, string]>> = {
  hatsumode: ["01-01", "01-07"],
  valentine: ["02-14", "02-14"],
  whiteday: ["03-14", "03-14"],
  tanabata: ["07-07", "07-07"],
  christmas: ["12-24", "12-25"],
};

export const BADGES: Badge[] = [
  { id: "first", name: "はじめの一枚", hint: "はじめて恋みくじをひく" },
  { id: "streak3", name: "三日つづけて", hint: "3日つづけてひく" },
  { id: "streak7", name: "一週間の恋みくじ", hint: "7日つづけてひく" },
  { id: "streak30", name: "ひと月の恋みくじ", hint: "30日つづけてひく" },
  { id: "daidaikichi", name: "はじめての大大吉", hint: "大大吉をひく" },
  { id: "collect10", name: "言葉あつめ", hint: "図鑑に10枚あつめる" },
  { id: "collect30", name: "言葉の宝箱", hint: "図鑑に30枚あつめる" },
  { id: "hatsumode", name: "初詣みくじ", hint: "1月1日〜7日にひく", seasonal: true },
  { id: "valentine", name: "バレンタインみくじ", hint: "2月14日にひく", seasonal: true },
  { id: "whiteday", name: "ホワイトデーみくじ", hint: "3月14日にひく", seasonal: true },
  { id: "tanabata", name: "七夕みくじ", hint: "7月7日にひく", seasonal: true },
  { id: "christmas", name: "クリスマスみくじ", hint: "12月24日・25日にひく", seasonal: true },
];

export function earnedBadges(p: Progress, today: string): Set<BadgeId> {
  const got = new Set<BadgeId>();
  const { best } = streakInfo(p, today);
  const collected = Object.values(p.got);
  if (p.days.length > 0) got.add("first");
  if (best >= 3) got.add("streak3");
  if (best >= 7) got.add("streak7");
  if (best >= 30) got.add("streak30");
  if (collected.some((c) => c.k === "daidaikichi")) got.add("daidaikichi");
  if (collected.length >= 10) got.add("collect10");
  if (collected.length >= 30) got.add("collect30");
  for (const [id, [from, to]] of Object.entries(SEASON_DAYS) as [BadgeId, [string, string]][]) {
    if (p.days.some((d) => d.slice(5) >= from && d.slice(5) <= to)) got.add(id);
  }
  return got;
}
