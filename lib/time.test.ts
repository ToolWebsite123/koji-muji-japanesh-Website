import { describe, expect, it } from "vitest";
import { formatUntilReset, fortuneDay, fortuneDayStartMs, nextResetMs } from "./time";

// The whole site (draw limit, aisho result, post limit, streak) changes day at 04:00 JST
describe("4:00 JST reset", () => {
  it("03:59 JST is still yesterday, 04:00 JST is the new day", () => {
    expect(fortuneDay(Date.parse("2026-12-09T03:59:59+09:00"))).toBe("2026-12-08");
    expect(fortuneDay(Date.parse("2026-12-09T04:00:00+09:00"))).toBe("2026-12-09");
  });

  it("works across month and year ends", () => {
    expect(fortuneDay(Date.parse("2027-01-01T00:30:00+09:00"))).toBe("2026-12-31");
    expect(fortuneDay(Date.parse("2027-01-01T04:00:00+09:00"))).toBe("2027-01-01");
  });

  it("fortuneDayStartMs gives 04:00 JST of the current fortune day", () => {
    expect(fortuneDayStartMs(Date.parse("2026-12-09T03:00:00+09:00"))).toBe(Date.parse("2026-12-08T04:00:00+09:00"));
    expect(fortuneDayStartMs(Date.parse("2026-12-09T23:00:00+09:00"))).toBe(Date.parse("2026-12-09T04:00:00+09:00"));
  });

  it("nextResetMs is the coming 04:00 JST, formatUntilReset counts down to it", () => {
    const before = Date.parse("2026-12-09T03:30:00+09:00");
    expect(nextResetMs(before)).toBe(Date.parse("2026-12-09T04:00:00+09:00"));
    expect(formatUntilReset(before)).toBe("あと30分");
    const evening = Date.parse("2026-12-09T20:37:00+09:00");
    expect(nextResetMs(evening)).toBe(Date.parse("2026-12-10T04:00:00+09:00"));
    expect(formatUntilReset(evening)).toBe("あと7時間23分");
    expect(formatUntilReset(Date.parse("2026-12-09T03:59:30+09:00"))).toBe("あと1分未満");
  });
});
