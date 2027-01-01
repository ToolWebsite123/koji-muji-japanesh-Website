import { describe, expect, it } from "vitest";
import { emptyKikkyoCounts, percentShares } from "./stats-calc";

describe("percentShares", () => {
  it("adds up to 100 with real counts", () => {
    const c = emptyKikkyoCounts();
    c.daikichi = 25;
    c.chukichi = 20;
    c.shokichi = 18;
    c.kichi = 17;
    c.suekichi = 13;
    c.daikyo = 7;
    const p = percentShares(c);
    expect(Object.values(p).reduce((s, n) => s + n, 0)).toBe(100);
    expect(p.daikichi).toBe(25);
  });

  it("largest remainder keeps the total at 100", () => {
    const c = emptyKikkyoCounts();
    c.daikichi = 1;
    c.chukichi = 1;
    c.kichi = 1;
    const p = percentShares(c);
    expect(Object.values(p).reduce((s, n) => s + n, 0)).toBe(100);
    expect([p.daikichi, p.chukichi, p.kichi].sort()).toEqual([33, 33, 34]);
  });

  it("all zero when nothing drawn (no fake percentages)", () => {
    expect(Object.values(percentShares(emptyKikkyoCounts()))).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});
