import { describe, expect, it } from "vitest";
import { LOVE_QUESTIONS, LOVE_TYPE_LIST, LOVE_TYPES, loveTypeById, loveTypeOf, type Side } from "./love-type";

describe("恋愛タイプ診断", () => {
  it("12 questions, 4 per axis, 8 different types", () => {
    expect(LOVE_QUESTIONS).toHaveLength(12);
    for (const axis of ["move", "say", "near"]) expect(LOVE_QUESTIONS.filter((q) => q.axis === axis)).toHaveLength(4);
    expect(new Set(LOVE_TYPE_LIST.map((t) => t.id)).size).toBe(8);
    expect(new Set(LOVE_TYPE_LIST.map((t) => t.name)).size).toBe(8);
  });

  it("every type's match is a real type, and never itself", () => {
    for (const t of LOVE_TYPE_LIST) {
      expect(loveTypeById(t.match)).toBeDefined();
      expect(t.match).not.toBe(t.id);
    }
  });

  it("all-a and all-b answers give the two ends", () => {
    expect(loveTypeOf(Array(12).fill("a")).id).toBe("hidamari");
    expect(loveTypeOf(Array(12).fill("b")).id).toBe("oshibana");
  });

  it("every type can be reached", () => {
    const seen = new Set<string>();
    for (const key of Object.keys(LOVE_TYPES)) {
      const answers = LOVE_QUESTIONS.map((q) => key[["move", "say", "near"].indexOf(q.axis)] as Side);
      const t = loveTypeOf(answers);
      expect(t).toBe(LOVE_TYPES[key]);
      seen.add(t.id);
    }
    expect(seen.size).toBe(8);
  });

  it("a 2–2 tie follows the first answer of that axis", () => {
    const answers = LOVE_QUESTIONS.map((q) => (q.axis === "move" ? (q.id === 1 || q.id === 4 ? "b" : "a") : "a")) as Side[];
    expect(loveTypeOf(answers).id).toBe("tegami");
    expect(() => loveTypeOf(["a"])).toThrow();
  });
});
