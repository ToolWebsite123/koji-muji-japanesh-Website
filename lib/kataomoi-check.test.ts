import { describe, expect, it } from "vitest";
import { KATAOMOI_QUESTIONS, kataomoiResult } from "./kataomoi-check";

describe("片思い「諦めるべき？」セルフチェック", () => {
  it("has 5 questions with 3 options each", () => {
    expect(KATAOMOI_QUESTIONS).toHaveLength(5);
    for (const q of KATAOMOI_QUESTIONS) expect(q.options).toHaveLength(3);
  });
  it("returns null until every question is answered", () => {
    expect(kataomoiResult([0, 0, 0, 0, null])).toBeNull();
    expect(kataomoiResult([])).toBeNull();
  });
  it("maps gentle / mixed / heavy answers without a give-up verdict", () => {
    expect(kataomoiResult([0, 0, 0, 0, 0])?.id).toBe("warm");
    expect(kataomoiResult([1, 1, 1, 1, 1])?.id).toBe("mixed");
    expect(kataomoiResult([2, 2, 1, 2, 2])?.id).toBe("rest");
    for (const answers of [[0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 2, 2]]) {
      const r = kataomoiResult(answers)!;
      expect(r.title + r.message).not.toContain("諦めなさい");
      expect(r.advice.length).toBeGreaterThanOrEqual(3);
    }
  });
  it("a clear refusal / block always gives the boundary result", () => {
    expect(kataomoiResult([0, 0, 2, 0, 0])?.id).toBe("boundary");
  });
});
