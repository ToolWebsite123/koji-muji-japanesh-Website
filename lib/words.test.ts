import { describe, expect, it } from "vitest";
import { LOVE_WORDS, WORD_CATEGORIES } from "./words";

describe("恋の言葉辞典", () => {
  it("has 30+ words, all fields filled, no duplicates", () => {
    expect(LOVE_WORDS.length).toBeGreaterThanOrEqual(30);
    const ids = new Set<string>();
    const words = new Set<string>();
    for (const w of LOVE_WORDS) {
      expect(w.id).toMatch(/^[a-z0-9-]+$/);
      expect(w.yomi).toMatch(/^[\u3041-\u309fー]+$/);
      expect(w.meaning.length).toBeGreaterThan(10);
      expect(w.hint.length).toBeGreaterThan(10);
      expect(WORD_CATEGORIES.map((c) => c.id)).toContain(w.category);
      ids.add(w.id);
      words.add(w.word);
    }
    expect(ids.size).toBe(LOVE_WORDS.length);
    expect(words.size).toBe(LOVE_WORDS.length);
  });
  it("every category has words", () => {
    for (const c of WORD_CATEGORIES) expect(LOVE_WORDS.some((w) => w.category === c.id)).toBe(true);
  });
});
