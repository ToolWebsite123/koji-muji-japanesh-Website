// 印刷できる恋みくじ: random slips from data/fortunes.json for school festivals and events.
// The server picks them (seeded, so the same link prints the same slips), the browser prints.
// Slips are fetched from /api/print only when the visitor makes a sheet, so the
// first /print HTML stays light (it used to carry every slip twice: markup + RSC).

import type { Fortune } from "./fortunes";
import type { Kikkyo } from "./kikkyo";
import { rng } from "./shinnen";

export const PRINT_MIN = 10;
export const PRINT_MAX = 100;
export const PRINT_DEFAULT = 30;
export const SLIPS_PER_PAGE = 9; // 3 × 3 on A4 portrait

export type PrintSlip = { id: string; kikkyo: Kikkyo; text: string[]; next: string };

// Events are fun: mostly good luck, some 大凶 for excitement (its message is still kind).
// Exported so the /print body table renders the same mix the picker uses.
export const PRINT_WEIGHTS: [Kikkyo, number][] = [
  ["daidaikichi", 4],
  ["daikichi", 22],
  ["chukichi", 22],
  ["shokichi", 16],
  ["kichi", 16],
  ["suekichi", 12],
  ["daikyo", 8],
];

export function clampCount(raw: unknown): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(n)) return PRINT_DEFAULT;
  return Math.min(PRINT_MAX, Math.max(PRINT_MIN, n));
}

export function parseSeed(raw: unknown): number | null {
  const n = Number.parseInt(String(raw ?? ""), 10);
  return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? n : null;
}

// n slips, each a different message while possible
export function pickPrintSlips(n: number, seed: number, fortunes: readonly Fortune[]): PrintSlip[] {
  const rand = rng(seed);
  const byLevel = new Map<Kikkyo, Fortune[]>();
  for (const f of fortunes) byLevel.set(f.kikkyo, [...(byLevel.get(f.kikkyo) ?? []), f]);
  const used = new Set<string>();
  const total = PRINT_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  const out: PrintSlip[] = [];
  for (let i = 0; i < n; i++) {
    let r = rand() * total;
    let level: Kikkyo = "kichi";
    for (const [k, w] of PRINT_WEIGHTS) {
      if ((r -= w) < 0) {
        level = k;
        break;
      }
    }
    const list = byLevel.get(level) ?? fortunes;
    const fresh = list.filter((f) => !used.has(f.id));
    const pool = fresh.length ? fresh : list;
    const f = pool[Math.floor(rand() * pool.length)];
    used.add(f.id);
    out.push({ id: f.id, kikkyo: f.kikkyo, text: f.text, next: f.next_step });
  }
  return out;
}

// A fresh seed for a new set of words (same range parseSeed accepts)
export function newPrintSeed(): number {
  return (crypto.getRandomValues(new Uint32Array(1))[0] & 0x7ffffffe) + 1;
}

// Where the browser asks for slips. The seed is in the URL, so the answer is
// the same for everyone and can be cached; the page URL carries it too, so a
// reload or a shared link prints the same sheets.
export function printSlipsPath(n: number, seed: number): string {
  return `/api/print?n=${n}&s=${seed}`;
}

export function toPages<T>(items: T[], size = SLIPS_PER_PAGE): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages;
}
