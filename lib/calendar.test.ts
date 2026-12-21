import { describe, expect, it } from "vitest";
import { addDays } from "./time";
import {
  CALENDAR_MAX_MONTH,
  CALENDAR_MIN_MONTH,
  clampCalendarMonth,
  getEventLabel,
  getMonthGrid,
  getRokuyo,
  getUpcomingTaian,
  isIchiryuManbaibi,
  isTaian,
  isTenshabi,
  shiftMonth,
} from "./calendar";

describe("calendar helpers (/calendar)", () => {
  it("handles boundaries of pre-computed lunar data", () => {
    expect(getRokuyo("2025-12-19")).toBeNull();
    expect(getRokuyo("2026-01-01")).not.toBeNull();
    expect(getRokuyo("2028-12-31")).not.toBeNull();
    expect(getRokuyo("2029-01-01")).toBeNull();
  });

  it("builds a full Sunday-first grid for 2026-12 with events and 大安", () => {
    const cells = getMonthGrid("2026-12");
    expect(cells.length % 7).toBe(0);
    expect(cells[0].weekday).toBe(0);
    expect(cells.at(-1)?.weekday).toBe(6);

    const inMonth = cells.filter((c) => c.inMonth);
    expect(inMonth).toHaveLength(31);

    const dec9 = inMonth.find((c) => c.date === "2026-12-09");
    expect(dec9?.rokuyo).toBe("大安");
    expect(dec9?.isTaian).toBe(true);

    const dec24 = inMonth.find((c) => c.date === "2026-12-24");
    expect(dec24?.eventLabel).toBe("クリスマスイブ");
  });

  it("covers leap-month periods in 2028 without null rokuyo", () => {
    const cells = getMonthGrid("2028-06").filter((c) => c.inMonth);
    expect(cells).toHaveLength(30);
    for (const cell of cells) {
      expect(cell.rokuyo).not.toBeNull();
    }
  });

  it("lists upcoming 大安 dates in chronological order", () => {
    const list = getUpcomingTaian("2026-12-08", 5);
    expect(list).toHaveLength(5);
    expect(list[0]).toEqual({ date: "2026-12-09", daysAhead: 1, eventLabel: null });
    for (let i = 0; i < list.length; i++) {
      expect(isTaian(list[i].date)).toBe(true);
      if (i > 0) expect(list[i].daysAhead).toBeGreaterThan(list[i - 1].daysAhead);
    }
  });

  it("shifts and clamps months cleanly across year boundaries", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    expect(clampCalendarMonth("2025-12")).toBe(CALENDAR_MIN_MONTH);
    expect(clampCalendarMonth("2029-01")).toBe(CALENDAR_MAX_MONTH);
    expect(getEventLabel("2026-02-14")).toBe("バレンタインデー");
  });

  it("calculates 一粒万倍日 / 天赦日 matching published 2026 and 2027 lists", () => {
    const collect = (year: number, fn: (d: string) => boolean) => {
      const out: string[] = [];
      for (let d = `${year}-01-01`; d.startsWith(String(year)); d = addDays(d, 1)) {
        if (fn(d)) out.push(d.slice(5));
      }
      return out;
    };
    // 2026: 一粒万倍日 64 days, 天赦日 6 days (published lists, checked 2026-12-21)
    expect(collect(2026, isTenshabi)).toEqual(["03-05", "05-04", "05-20", "07-19", "10-01", "12-16"]);
    const ichi2026 = collect(2026, isIchiryuManbaibi);
    expect(ichi2026).toHaveLength(64);
    expect(ichi2026.filter((d) => d.startsWith("01-"))).toEqual(["01-01", "01-02", "01-05", "01-14", "01-17", "01-26", "01-29"]);
    expect(ichi2026.filter((d) => d.startsWith("02-"))).toEqual(["02-08", "02-13", "02-20", "02-25"]);
    expect(ichi2026.filter((d) => d.startsWith("12-"))).toEqual(["12-01", "12-02", "12-15", "12-16", "12-27", "12-28"]);
    // 2027: 一粒万倍日 60 days, 天赦日 6 days
    expect(collect(2027, isTenshabi)).toEqual(["02-28", "04-29", "05-15", "07-14", "09-26", "12-11"]);
    const ichi2027 = collect(2027, isIchiryuManbaibi);
    expect(ichi2027).toHaveLength(60);
    expect(ichi2027.filter((d) => d.startsWith("01-"))).toEqual(["01-09", "01-12", "01-21", "01-24"]);
    // 節入り day itself is the new 節月: 2026-03-05 啓蟄, 寅日 in 卯月
    expect(isIchiryuManbaibi("2026-03-05")).toBe(true);
    expect(isIchiryuManbaibi("2026-02-09")).toBe(false);
    // Outside the 節入り table: no claim
    expect(isIchiryuManbaibi("2025-12-31")).toBe(false);
    expect(isTenshabi("2029-01-01")).toBe(false);
  });
});
