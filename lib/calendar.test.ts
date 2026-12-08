import { describe, expect, it } from "vitest";
import {
  CALENDAR_MAX_MONTH,
  CALENDAR_MIN_MONTH,
  clampCalendarMonth,
  getEventLabel,
  getMonthGrid,
  getRokuyo,
  getUpcomingTaian,
  isTaian,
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
});

