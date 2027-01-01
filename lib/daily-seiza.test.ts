import { describe, expect, it } from "vitest";
import { SEIZA_DISCLAIMER, dailySeizaForSign, dailySeizaRanking, isValidSeizaDay } from "./daily-seiza";
import { STAR_SIGNS } from "./tanjoubi";

describe("12星座・今日の恋愛運 (Phase D)", () => {
  it("every day ranks all 12 signs exactly once, ranks 1-12", () => {
    const ranking = dailySeizaRanking("2027-01-01");
    expect(ranking).toHaveLength(12);
    expect(ranking.map((e) => e.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(new Set(ranking.map((e) => e.sign.id))).toEqual(new Set(STAR_SIGNS.map((s) => s.id)));
    for (const e of ranking) {
      expect(e.headline.length).toBeGreaterThan(5);
      expect(e.text.length).toBeGreaterThan(30);
      expect(e.luckyAction.length).toBeGreaterThan(5);
      expect(e.luckyColor.length).toBeGreaterThan(1);
      expect(e.stars).toBeGreaterThanOrEqual(2);
      expect(e.stars).toBeLessThanOrEqual(5);
      expect(e.text).not.toMatch(/必ず|絶対|保証|不幸|最悪/);
    }
    // Stars follow the rank band, never below the gentle floor
    expect(ranking[0].stars).toBe(5);
    expect(ranking[11].stars).toBe(2);
  });

  it("same day, same ranking; next day, a different ranking", () => {
    const a = dailySeizaRanking("2027-01-01");
    expect(dailySeizaRanking("2027-01-01")).toEqual(a);
    const orders = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      orders.add(dailySeizaRanking(`2027-02-${String(d).padStart(2, "0")}`).map((e) => e.sign.id).join(","));
    }
    expect(orders.size).toBeGreaterThan(20);
  });

  it("over a month every sign reaches both the top and the bottom band", () => {
    const top = new Set<string>();
    const bottom = new Set<string>();
    for (let d = 1; d <= 31; d++) {
      const ranking = dailySeizaRanking(`2027-03-${String(d).padStart(2, "0")}`);
      for (const e of ranking.slice(0, 3)) top.add(e.sign.id);
      for (const e of ranking.slice(9)) bottom.add(e.sign.id);
    }
    expect(top.size).toBe(12);
    expect(bottom.size).toBe(12);
  });

  it("per-sign lookup matches the ranking; unknown sign is null", () => {
    const entry = dailySeizaForSign("2027-01-01", "aries");
    expect(entry?.sign.name).toBe("牡羊座");
    expect(entry).toEqual(dailySeizaRanking("2027-01-01").find((e) => e.sign.id === "aries"));
    expect(dailySeizaForSign("2027-01-01", "unknown")).toBeNull();
  });

  it("malformed days give no ranking instead of an invented one", () => {
    expect(isValidSeizaDay("2027-01-01")).toBe(true);
    expect(isValidSeizaDay("2024-02-29")).toBe(true);
    expect(isValidSeizaDay("2027-02-29")).toBe(false);
    expect(isValidSeizaDay("2027-13-01")).toBe(false);
    expect(isValidSeizaDay("2027/01/01")).toBe(false);
    expect(isValidSeizaDay("")).toBe(false);
    expect(dailySeizaRanking("2027-02-29")).toEqual([]);
    expect(dailySeizaRanking("")).toEqual([]);
    expect(SEIZA_DISCLAIMER).toContain("目安");
  });
});
