import { describe, expect, it } from "vitest";
import { checkEma, EMA_MAX, normalizeEma } from "./ema";
describe("ema", () => {
  it("normalizes and limits", () => {
    expect(normalizeEma(" 願い \n\n ごと ")).toBe("願い\nごと");
    expect(checkEma("あ")).toBe("empty");
    expect(checkEma("あ".repeat(EMA_MAX + 1))).toBe("too_long");
    expect(checkEma("すてきな出会いがありますように")).toBeNull();
  });
});
