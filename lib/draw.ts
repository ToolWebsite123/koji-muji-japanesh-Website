// Fortune choosing logic (PRD F4). Pure functions: no database, no cookies,
// so they are easy to unit test (lib/draw.test.ts).

import { EVENT_DAYS, isTaian } from "./calendar";
import type { Fortune } from "./fortunes";
import { KIKKYO_ORDER, type Kikkyo } from "./kikkyo";
import type { Profile } from "./profile";
import { daysBetween } from "./time";

export type RandomFn = () => number; // returns 0 <= n < 1

// --- Rules (decided with the project owner) ---
// Chance of each level in percent (each list adds up to 100). The しくみ page shows this table.
type DrawLevel = Exclude<Kikkyo, "daidaikichi">;
export const KIKKYO_ODDS: Record<"normal" | "taian", Record<DrawLevel, number>> = {
  normal: { daikichi: 25, chukichi: 20, shokichi: 18, kichi: 17, suekichi: 13, daikyo: 7 },
  taian: { daikichi: 80, chukichi: 7, shokichi: 4, kichi: 4, suekichi: 3, daikyo: 2 },
};
export const DAIDAIKICHI_CHANCE = 0.02; // 2% per draw, only on special days
export const DAIDAIKICHI_DAILY_LIMIT = 3; // whole site, per day
export const REPEAT_DAYS = 30; // same fortune not again within 30 days
export const RECENT_MAX = 30;

export { EVENT_DAYS };

export function isEventDay(day: string): boolean {
  return EVENT_DAYS.includes(day.slice(5));
}

// 大大吉 can only appear on 大安 or an event day
export function isSpecialDay(day: string): boolean {
  return isTaian(day) || isEventDay(day);
}

// Should we TRY for 大大吉? (The site-wide quota is checked in the database.)
export function rollDaidaikichi(day: string, random: RandomFn): boolean {
  return isSpecialDay(day) && random() < DAIDAIKICHI_CHANCE;
}

export function rollNormalKikkyo(day: string, random: RandomFn): Kikkyo {
  const odds = KIKKYO_ODDS[isTaian(day) ? "taian" : "normal"];
  let roll = random() * 100;
  for (const level of KIKKYO_ORDER) {
    if (level === "daidaikichi") continue; // own rule: rollDaidaikichi + daily limit
    roll -= odds[level];
    if (roll < 0) return level;
  }
  return "kichi"; // not reachable: each list adds up to 100 (lib/draw.test.ts)
}

// Seasonal fortunes only appear between season_start and season_end ("MM-DD")
export function inSeason(f: Fortune, day: string): boolean {
  if (!f.season_start || !f.season_end) return true;
  const md = day.slice(5);
  return f.season_start <= f.season_end
    ? md >= f.season_start && md <= f.season_end
    : md >= f.season_start || md <= f.season_end; // e.g. 12-20 .. 01-07
}

// A tag list only allows the listed values; "secret" never matches a list
function tagOk(list: string[] | undefined, value: string): boolean {
  return !list || list.includes(value);
}

export function matchesProfile(f: Fortune, p: Profile): boolean {
  return (
    tagOk(f.tags.status, p.status) &&
    tagOk(f.tags.relation, p.relation) &&
    tagOk(f.tags.gender, p.gender) &&
    tagOk(f.tags.targetGender, p.targetGender) &&
    tagOk(f.tags.lifeStage, p.lifeStage)
  );
}

// True when the fortune has no profile tag restrictions ("for everyone")
function isForEveryone(f: Fortune): boolean {
  return Object.values(f.tags).every((v) => !v || v.length === 0);
}

export type SelectInput = {
  fortunes: Fortune[];
  profile: Profile;
  day: string;
  kikkyo: Kikkyo;
  recentIds: string[];
  random: RandomFn;
  slip?: number; // 1-12 chosen slip, rotates pick within pool
};

// Tags filter -> remove recently seen -> random pick.
// Falls back step by step so a fortune is always found.
export function selectFortune({ fortunes, profile, day, kikkyo, recentIds, random, slip }: SelectInput): Fortune | null {
  const sameKind = fortunes.filter((f) => f.kikkyo === kikkyo && inSeason(f, day));
  let pool = sameKind.filter((f) => matchesProfile(f, profile));
  if (pool.length === 0) pool = sameKind.filter(isForEveryone);
  if (pool.length === 0) pool = sameKind;

  const fresh = pool.filter((f) => !recentIds.includes(f.id));
  const finalPool = fresh.length > 0 ? fresh : pool; // small pools: allow repeats
  if (finalPool.length === 0) return null;
  const base = Math.floor(random() * finalPool.length);
  const rotate = slip && slip >= 1 && slip <= 12 ? slip - 1 : 0;
  return finalPool[(base + rotate) % finalPool.length];
}

// Keep only fortunes seen in the last 30 days (max 30 entries): [id, day][]
// Keeps the last 30 days, one entry per fortune (latest day), oldest first.
// The list may mix the cookie and the database (G1), so duplicates are merged.
export function pruneRecent(recent: [string, string][], today: string): [string, string][] {
  const latest = new Map<string, string>();
  for (const [id, d] of recent) {
    if (daysBetween(d, today) >= REPEAT_DAYS) continue;
    const seen = latest.get(id);
    if (!seen || d > seen) latest.set(id, d);
  }
  return [...latest]
    .toSorted((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0))
    .slice(-RECENT_MAX);
}

// --- Randomness (crypto quality, works in Workers and browsers) ---
export function secureRandom(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
}

const SLUG_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o, 1/l/i
export function randomSlug(length = 10): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => SLUG_ALPHABET[b % SLUG_ALPHABET.length]).join("");
}
