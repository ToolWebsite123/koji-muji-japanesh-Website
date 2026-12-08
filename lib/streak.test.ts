import { describe, expect, it } from "vitest";
import { emptyProgress, type Progress, recordDraw } from "./progress";
import { applyFreeze, earnedBadges, freezeAvailable, streakInfo } from "./streak";

function withDays(days: string[], freezes: string[] = []): Progress {
  return { ...emptyProgress(), days, freezes };
}

// Draw on `day` the way the result page does: record, then maybe use a freeze
function drawOn(p: Progress, day: string, fid = `f${day.replace(/-/g, "")}`, kikkyo = "daikichi" as const): Progress {
  return applyFreeze(recordDraw(p, { fid, kikkyo, lines: ["x"], day, slug: "abcdefghjk" }), day);
}

describe("streakInfo", () => {
  it("counts days in a row ending today", () => {
    const s = streakInfo(withDays(["2026-12-06", "2026-12-07", "2026-12-08"]), "2026-12-08");
    expect(s).toEqual({ current: 3, best: 3, drewToday: true });
  });

  it("keeps the streak alive until today is drawn", () => {
    const s = streakInfo(withDays(["2026-12-06", "2026-12-07"]), "2026-12-08");
    expect(s.current).toBe(2);
    expect(s.drewToday).toBe(false);
  });

  it("breaks after a missed day without a freeze", () => {
    const s = streakInfo(withDays(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-06"]), "2026-12-06");
    expect(s.current).toBe(1);
    expect(s.best).toBe(3);
  });

  it("a freeze joins the chain but is not counted as a draw", () => {
    const s = streakInfo(withDays(["2026-12-05", "2026-12-07", "2026-12-08"], ["2026-12-06"]), "2026-12-08");
    expect(s.current).toBe(3);
  });
});

describe("applyFreeze", () => {
  it("covers one missed day, once per month", () => {
    let p = emptyProgress();
    p = drawOn(p, "2026-12-01");
    p = drawOn(p, "2026-12-03"); // missed 12-02 → freeze used
    expect(p.freezes).toEqual(["2026-12-02"]);
    expect(streakInfo(p, "2026-12-03").current).toBe(2);

    p = drawOn(p, "2026-12-05"); // missed 12-04 → no freeze left this month
    expect(p.freezes).toEqual(["2026-12-02"]);
    expect(streakInfo(p, "2026-12-05").current).toBe(1);
    expect(freezeAvailable(p, "2026-12-20")).toBe(false);
    expect(freezeAvailable(p, "2027-01-02")).toBe(true);
  });

  it("does not cover two or more missed days", () => {
    let p = drawOn(emptyProgress(), "2026-12-01");
    p = drawOn(p, "2026-12-04");
    expect(p.freezes).toEqual([]);
  });

  it("does nothing for the first draw or a draw the next day", () => {
    let p = drawOn(emptyProgress(), "2026-12-01");
    p = drawOn(p, "2026-12-02");
    expect(p.freezes).toEqual([]);
  });
});

describe("earnedBadges", () => {
  it("gives first, streak and season badges", () => {
    let p = emptyProgress();
    for (let d = 18; d <= 25; d++) p = drawOn(p, `2026-12-${d}`);
    const b = earnedBadges(p, "2026-12-25");
    expect(b.has("first")).toBe(true);
    expect(b.has("streak3")).toBe(true);
    expect(b.has("streak7")).toBe(true);
    expect(b.has("streak30")).toBe(false);
    expect(b.has("christmas")).toBe(true);
    expect(b.has("valentine")).toBe(false);
  });

  it("gives the 大大吉 badge and collection badges", () => {
    let p = drawOn(emptyProgress(), "2026-02-14", "dd1", "daidaikichi" as never);
    expect(earnedBadges(p, "2026-02-14").has("daidaikichi")).toBe(true);
    expect(earnedBadges(p, "2026-02-14").has("valentine")).toBe(true);
    for (let i = 0; i < 10; i++) p = drawOn(p, `2026-03-${String(i + 1).padStart(2, "0")}`);
    expect(earnedBadges(p, "2026-03-10").has("collect10")).toBe(true);
  });
});
