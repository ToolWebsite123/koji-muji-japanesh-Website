import { describe, expect, it } from "vitest";
import { FUKUEN_QUESTIONS, fukuenResult } from "./fukuen-check";

const base = { reason: "clear", time: "long", wish: "rebuild", boundary: "open" };

describe("復縁 振り返りチェック", () => {
  it("asks about reason, time passed, real wish and the other person's boundary", () => {
    expect(FUKUEN_QUESTIONS.map((q) => q.id)).toEqual(["reason", "time", "wish", "boundary"]);
  });
  it("returns null until every question is answered with a known option", () => {
    expect(fukuenResult({ ...base, wish: null })).toBeNull();
    expect(fukuenResult({ ...base, wish: "bogus" })).toBeNull();
  });
  it("safety wins over everything, then a stated boundary", () => {
    expect(fukuenResult({ ...base, reason: "unsafe", boundary: "closed", time: "week" })?.id).toBe("safety");
    expect(fukuenResult({ ...base, boundary: "closed", time: "week" })?.id).toBe("boundary");
  });
  it("recent breakup cools down, loneliness is named, otherwise reflection", () => {
    expect(fukuenResult({ ...base, time: "week" })?.id).toBe("cooling");
    expect(fukuenResult({ ...base, time: "month" })?.id).toBe("cooling");
    expect(fukuenResult({ ...base, wish: "lonely" })?.id).toBe("lonely");
    expect(fukuenResult(base)?.id).toBe("reflect");
    expect(fukuenResult({ ...base, reason: "unclear", wish: "talk", boundary: "silent" })?.id).toBe("reflect");
  });
  it("every result has kind straight-talk wording and no percentage", () => {
    const variants = [
      { ...base, reason: "unsafe" },
      { ...base, boundary: "closed" },
      { ...base, time: "week" },
      { ...base, wish: "lonely" },
      base,
    ];
    for (const v of variants) {
      const r = fukuenResult(v)!;
      expect(r.straightMessage.length).toBeGreaterThan(0);
      expect(r.straightMessage).not.toBe(r.message);
      expect(r.straightAdvice.length).toBeGreaterThanOrEqual(3);
      const all = [r.title, r.message, r.straightMessage, ...r.advice, ...r.straightAdvice].join("");
      expect(all).not.toMatch(/\d+\s*[%％]/);
    }
  });
});
