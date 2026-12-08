import { describe, expect, it } from "vitest";
import { AISHO, AISHO_RANK_LABEL, aishoFor, pairKey } from "./aisho";

describe("ふたり相性みくじ", () => {
  it("every result has all fields, ids and texts are unique", () => {
    const ids = new Set<string>();
    const titles = new Set<string>();
    for (const r of AISHO) {
      expect(r.lines).toHaveLength(3);
      expect(r.kaisetsu.length).toBeGreaterThanOrEqual(2);
      expect(r.next.length).toBeGreaterThan(5);
      expect(AISHO_RANK_LABEL[r.rank]).toBeTruthy();
      ids.add(r.id);
      titles.add(r.title);
    }
    expect(ids.size).toBe(AISHO.length);
    expect(titles.size).toBe(AISHO.length);
    for (const rank of Object.keys(AISHO_RANK_LABEL)) expect(AISHO.some((r) => r.rank === rank)).toBe(true);
  });

  it("same pair, same day -> same result, in any order and any writing", () => {
    const a = aishoFor("さくら", "ハルト", "2026-12-08");
    expect(aishoFor("ハルト", "さくら", "2026-12-08")).toBe(a);
    expect(aishoFor(" サクラ ", "はると", "2026-12-08")).toBe(a);
    expect(pairKey("ＡＢＣ", "x")).toBe(pairKey("X", "abc"));
  });

  it("results change across days and pairs, and every rank appears", () => {
    const seen = new Set<string>();
    const ranks = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      for (const b of ["ゆい", "そら", "りく", "みお", "かい"]) {
        const r = aishoFor("あおい", b, `2026-02-${String(d).padStart(2, "0")}`);
        seen.add(r.id);
        ranks.add(r.rank);
      }
    }
    expect(seen.size).toBeGreaterThan(10);
    expect(ranks.size).toBe(5);
  });
});
