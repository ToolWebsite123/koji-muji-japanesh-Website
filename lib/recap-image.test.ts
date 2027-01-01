import { describe, expect, it } from "vitest";
import type { HistoryEntry } from "./history";
import type { Kikkyo } from "./kikkyo";
import { availableRecapMonths, isMonthKey, monthLabel, summarizeMonthlyRecap } from "./recap-image";

let n = 0;
const entry = (day: string, kikkyo: Kikkyo, taian = false): HistoryEntry => ({
  slug: `slug${String(n++).padStart(6, "0")}`,
  day,
  kikkyo,
  lines: ["a", "b", "c"],
  taian,
});

describe("monthly recap summary", () => {
  it("counts only the chosen month, with best/most-common/streak", () => {
    const entries = [
      entry("2026-11-30", "daidaikichi", true), // other month: ignored
      entry("2026-12-01", "chukichi"),
      entry("2026-12-02", "daikichi", true),
      entry("2026-12-03", "chukichi"),
      entry("2026-12-05", "suekichi"),
      entry("2027-01-01", "daikyo"), // other month: ignored
    ];
    const s = summarizeMonthlyRecap(entries, "2026-12");
    expect(s.monthLabel).toBe("2026年12月");
    expect(s.total).toBe(4);
    expect(s.daysDrawn).toBe(4);
    expect(s.taianDays).toBe(1);
    expect(s.counts.chukichi).toBe(2);
    expect(s.counts.daidaikichi).toBe(0);
    expect(s.best).toBe("daikichi");
    expect(s.mostCommon).toBe("chukichi");
    expect(s.longestStreak).toBe(3); // 1,2,3 then a gap
    expect(s.firstDay).toBe("2026-12-01");
    expect(s.lastDay).toBe("2026-12-05");
  });

  it("breaks most-common ties toward the better level and dedupes days", () => {
    const entries = [
      entry("2026-12-10", "suekichi", true),
      entry("2026-12-10", "shokichi", true), // same day twice
      entry("2026-12-11", "suekichi"),
      entry("2026-12-12", "shokichi"),
    ];
    const s = summarizeMonthlyRecap(entries, "2026-12");
    expect(s.total).toBe(4);
    expect(s.daysDrawn).toBe(3);
    expect(s.taianDays).toBe(1); // one 大安 day, counted once
    expect(s.mostCommon).toBe("shokichi"); // 2 vs 2, better level wins
    expect(s.longestStreak).toBe(3);
  });

  it("is honest about an empty month", () => {
    const s = summarizeMonthlyRecap([], "2026-12");
    expect(s.total).toBe(0);
    expect(s.best).toBeNull();
    expect(s.mostCommon).toBeNull();
    expect(s.longestStreak).toBe(0);
    expect(s.firstDay).toBeNull();
  });

  it("rejects bad month keys and lists months newest first", () => {
    expect(isMonthKey("2026-12")).toBe(true);
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey("2026-1")).toBe(false);
    expect(() => summarizeMonthlyRecap([], "2026-13")).toThrow(RangeError);
    expect(monthLabel("2027-01")).toBe("2027年1月");
    const entries = [entry("2026-11-01", "kichi"), entry("2027-01-02", "kichi"), entry("2026-11-03", "kichi")];
    expect(availableRecapMonths(entries)).toEqual(["2027-01", "2026-11"]);
  });
});
