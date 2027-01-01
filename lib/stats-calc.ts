// Pure helpers for the public aggregate stats (Hook A + D, Phase A).
// Only real totals from the database are shown; percentages are computed
// from those totals, never estimated. Browser-safe (no DB import).

import { KIKKYO_ORDER, type Kikkyo } from "./kikkyo";

export type KikkyoCounts = Record<Kikkyo, number>;

export function emptyKikkyoCounts(): KikkyoCounts {
  return Object.fromEntries(KIKKYO_ORDER.map((k) => [k, 0])) as KikkyoCounts;
}

// Whole-number shares that always add up to 100 (largest remainder).
// All zero when nothing was drawn yet, so the UI can say so honestly.
export function percentShares(counts: KikkyoCounts): KikkyoCounts {
  const total = KIKKYO_ORDER.reduce((s, k) => s + counts[k], 0);
  const out = emptyKikkyoCounts();
  if (total <= 0) return out;
  const parts = KIKKYO_ORDER.map((k) => {
    const exact = (counts[k] / total) * 100;
    return { k, floor: Math.floor(exact), rest: exact - Math.floor(exact) };
  });
  let left = 100 - parts.reduce((s, p) => s + p.floor, 0);
  for (const p of [...parts].sort((a, b) => b.rest - a.rest)) {
    if (left <= 0) break;
    p.floor += 1;
    left -= 1;
  }
  for (const p of parts) out[p.k] = p.floor;
  return out;
}

export type PublicStats = {
  day: string;
  draws: number; // today, real total
  monthDraws: number; // this month, real total
  todayByKikkyo: KikkyoCounts;
  monthByKikkyo: KikkyoCounts;
  specialDay: boolean; // 大安 or event day: 大大吉 can appear
  daidaikichiLeft: number | null; // real remaining today, null when not a special day
};
