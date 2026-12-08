// 六曜 (rokuyō): 大安, 赤口, 先勝, 友引, 先負, 仏滅.
// Rule: (old-calendar month + old-calendar day) % 6 picks the name.
// Old-calendar month start dates come from lib/lunar-months.ts (pre-computed).

import { LUNAR_DATA_END, LUNAR_MONTHS } from "./lunar-months";
import { addDays, daysBetween } from "./time";

export const ROKUYO = ["大安", "赤口", "先勝", "友引", "先負", "仏滅"] as const;
export type Rokuyo = (typeof ROKUYO)[number];

// 六曜 of a "YYYY-MM-DD" JST date, or null if outside the data range
export function getRokuyo(date: string): Rokuyo | null {
  if (date > LUNAR_DATA_END || date < LUNAR_MONTHS[0][0]) return null;

  // Find the last month that started on or before this date
  let current = LUNAR_MONTHS[0];
  for (const m of LUNAR_MONTHS) {
    if (m[0] > date) break;
    current = m;
  }
  const [start, month] = current;
  const day = daysBetween(start, date) + 1;
  return ROKUYO[(month + day) % 6];
}

export function isTaian(date: string): boolean {
  return getRokuyo(date) === "大安";
}

// Days until the next 大安 (0 = today is 大安), or null if unknown
export function daysUntilTaian(date: string): number | null {
  // 大安 comes at least every ~8 days, even across month changes
  for (let i = 0; i <= 12; i++) {
    const r = getRokuyo(addDays(date, i));
    if (r === null) return null;
    if (r === "大安") return i;
  }
  return null;
}
