import { describe, expect, it } from "vitest";
import { SIGN_QUESTIONS, signResult } from "./signs";

describe("脈ありサインチェック", () => {
  it("has 10 unique questions", () => {
    expect(SIGN_QUESTIONS).toHaveLength(10);
    expect(new Set(SIGN_QUESTIONS).size).toBe(10);
  });
  it("maps every score 0..10 to a gentle result with advice", () => {
    const ids = [];
    for (let n = 0; n <= 10; n++) {
      const r = signResult(n);
      expect(r.advice.length).toBeGreaterThanOrEqual(2);
      expect(r.straightAdvice.length).toBeGreaterThanOrEqual(2);
      expect(r.straightAdvice).not.toEqual(r.advice);
      ids.push(r.id);
    }
    expect(ids).toEqual(["start", "start", "start", "growing", "growing", "growing", "good", "good", "good", "many", "many"]);
  });
});
