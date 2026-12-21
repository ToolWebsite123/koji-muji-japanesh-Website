import { describe, expect, it } from "vitest";
import { SIGN_QUESTIONS } from "./signs";
import { LINE_SIGNS, SHOKUBA_SIGNS, signsVariantResult } from "./signs-variants";

describe("脈ありサイン situation versions (LINE / 職場)", () => {
  it("each has 10 unique questions, genuinely different from /signs and each other", () => {
    for (const variant of [LINE_SIGNS, SHOKUBA_SIGNS]) {
      expect(variant.questions).toHaveLength(10);
      expect(new Set(variant.questions).size).toBe(10);
      for (const q of variant.questions) expect(SIGN_QUESTIONS).not.toContain(q);
    }
    expect(LINE_SIGNS.questions.filter((q) => SHOKUBA_SIGNS.questions.includes(q))).toEqual([]);
  });

  it("LINE questions cover reply/read-receipt/stamp/who-starts; 職場 cover break/shift", () => {
    const line = LINE_SIGNS.questions.join("");
    for (const word of ["返信", "既読", "スタンプ", "相手から", "グループ"]) expect(line).toContain(word);
    const shokuba = SHOKUBA_SIGNS.questions.join("");
    for (const word of ["休憩", "シフト", "バイト", "部活"]) expect(shokuba).toContain(word);
  });

  it("every score 0..10 maps to a gentle result with advice, titles differ per variant", () => {
    for (const variant of [LINE_SIGNS, SHOKUBA_SIGNS]) {
      const ids = [];
      for (let n = 0; n <= 10; n++) {
        const r = signsVariantResult(variant, n);
        expect(r.advice.length).toBeGreaterThanOrEqual(3);
        expect(r.message.length).toBeGreaterThan(30);
        ids.push(r.id);
      }
      expect(ids).toEqual(["start", "start", "start", "growing", "growing", "growing", "good", "good", "good", "many", "many"]);
    }
    const lineTitles = LINE_SIGNS.results.map((r) => r.title);
    for (const r of SHOKUBA_SIGNS.results) expect(lineTitles).not.toContain(r.title);
  });
});
