import { describe, expect, it } from "vitest";
import { LOVE_TYPE_LIST } from "./love-type";
import {
  LOVE_TYPE_PAIRS,
  isCanonicalPairOrder,
  pairBySlug,
  pairHref,
  pairSlug,
  pairUniqueChars,
  pairUniqueText,
} from "./love-type-pairs";

describe("恋愛タイプ相性 pairs", () => {
  it("36 unordered pairs incl. same-type, covering every combination exactly once", () => {
    expect(LOVE_TYPE_PAIRS).toHaveLength(36);
    expect(new Set(LOVE_TYPE_PAIRS.map(pairSlug)).size).toBe(36);
    expect(LOVE_TYPE_PAIRS.filter((p) => p.a === p.b)).toHaveLength(8);
    const expected = new Set<string>();
    LOVE_TYPE_LIST.forEach((a, i) => {
      LOVE_TYPE_LIST.slice(i).forEach((b) => expected.add(`${a.id}-${b.id}`));
    });
    expect(new Set(LOVE_TYPE_PAIRS.map(pairSlug))).toEqual(expected);
    for (const pair of LOVE_TYPE_PAIRS) {
      expect(isCanonicalPairOrder(pair), pairSlug(pair)).toBe(true);
      expect(pairBySlug(pairSlug(pair))).toBe(pair);
      expect(pairHref(pair)).toBe(`/love-type/aisho/${pairSlug(pair)}`);
    }
    // reversed order is not a page (would duplicate the canonical pair)
    expect(pairBySlug("komorebi-hidamari")).toBeUndefined();
  });

  it("every pair has 300+ unique hand-written characters", () => {
    for (const pair of LOVE_TYPE_PAIRS) {
      expect(pairUniqueChars(pair), pairSlug(pair)).toBeGreaterThanOrEqual(300);
    }
    const counts = LOVE_TYPE_PAIRS.map(pairUniqueChars);
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(400);
  });

  it("no sentence is repeated across pairs (no name-swapped template filler)", () => {
    const seen = new Map<string, string>();
    for (const pair of LOVE_TYPE_PAIRS) {
      for (const sentence of pairUniqueText(pair).split("。")) {
        const s = sentence.trim();
        if (!s) continue;
        expect(seen.has(s), `${pairSlug(pair)} repeats a sentence from ${seen.get(s)}: ${s}`).toBe(false);
        seen.set(s, pairSlug(pair));
      }
    }
  });

  it("pair text never targets 相性占い (/aisho's keyword)", () => {
    for (const pair of LOVE_TYPE_PAIRS) {
      expect(pairUniqueText(pair)).not.toContain("相性占い");
    }
  });
});
