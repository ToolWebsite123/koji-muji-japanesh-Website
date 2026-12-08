// "Similar ideas" hint for みんなの声ボード: simple 2-character overlap, no AI.

import { normalizeForCheck } from "./ng-words";

// Phrases almost every request has; they would make everything look similar
const COMMON = ["してほしい", "がほしい", "をほしい", "ほしい", "ください", "できたら", "できる", "ように", "したい", "きのう", "機能", "です", "ます", "って", "いい"];

function grams(text: string): Set<string> {
  let t = normalizeForCheck(text);
  for (const c of COMMON) t = t.split(c).join(" ");
  const out = new Set<string>();
  for (const part of t.split(" ")) {
    if (part.length === 1) out.add(part);
    for (let i = 0; i < part.length - 1; i++) out.add(part.slice(i, i + 2));
  }
  return out;
}

// 0..1: how much of the query is found in the other text
export function similarity(query: string, other: string): number {
  const q = grams(query);
  if (q.size < 2) return 0;
  const o = grams(other);
  let hit = 0;
  for (const g of q) if (o.has(g)) hit++;
  return hit / q.size;
}

export function findSimilar<T extends { title: string; body: string }>(query: string, items: T[], max = 3, min = 0.3): T[] {
  return items
    .map((item) => ({ item, score: Math.max(similarity(query, item.title), similarity(query, `${item.title} ${item.body}`) * 0.9) }))
    .filter((x) => x.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((x) => x.item);
}
