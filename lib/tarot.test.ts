import { describe, expect, it } from "vitest";
import { drawTarot, TAROT_CARDS } from "./tarot";

describe("恋愛タロット cards", () => {
  it("has the 22 major arcana with unique ids and original meanings", () => {
    expect(TAROT_CARDS).toHaveLength(22);
    expect(new Set(TAROT_CARDS.map((c) => c.id)).size).toBe(22);
    for (const card of TAROT_CARDS) {
      expect(card.upright.length, card.id).toBeGreaterThan(30);
      expect(card.reversed.length, card.id).toBeGreaterThan(30);
      expect(card.action.length, card.id).toBeGreaterThan(8);
      // No frightening wording, even for the dark cards
      expect(`${card.upright}${card.reversed}`).not.toMatch(/死ぬ|不幸|絶望|呪い|別れなさい/);
    }
  });

  it("draws distinct cards with an orientation", () => {
    let seed = 0.12345;
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < 50; i++) {
      const drawn = drawTarot(3, random);
      expect(new Set(drawn.map((d) => d.card.id)).size).toBe(3);
      for (const d of drawn) expect(typeof d.reversed).toBe("boolean");
    }
    expect(drawTarot(1, random)).toHaveLength(1);
  });
});
