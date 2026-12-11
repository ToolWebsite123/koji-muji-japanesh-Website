import { describe, expect, it } from "vitest";
import { isValidBirthday, signOf, soulmateOf } from "./soulmate";

const p = (name: string, month: number, day: number) => ({ name, birthday: { month, day } });

describe("ソウルメイト診断", () => {
  it("zodiac signs at the borders", () => {
    expect(signOf({ month: 1, day: 19 }).name).toBe("やぎ座");
    expect(signOf({ month: 1, day: 20 }).name).toBe("みずがめ座");
    expect(signOf({ month: 3, day: 21 }).name).toBe("おひつじ座");
    expect(signOf({ month: 7, day: 23 }).name).toBe("しし座");
    expect(signOf({ month: 12, day: 21 }).name).toBe("いて座");
    expect(signOf({ month: 12, day: 22 }).name).toBe("やぎ座");
  });

  it("checks birthdays (Feb 29 is OK, Feb 30 is not)", () => {
    expect(isValidBirthday({ month: 2, day: 29 })).toBe(true);
    expect(isValidBirthday({ month: 2, day: 30 })).toBe(false);
    expect(isValidBirthday({ month: 13, day: 1 })).toBe(false);
    expect(isValidBirthday({ month: 4, day: 31 })).toBe(false);
  });

  it("same result in either order and on every call", () => {
    const a = p("ゆい", 4, 12);
    const b = p("そら", 9, 30);
    expect(soulmateOf(a, b)).toEqual({ ...soulmateOf(b, a), signs: soulmateOf(a, b).signs, elements: soulmateOf(a, b).elements });
    expect(soulmateOf(a, b).score).toBe(soulmateOf(b, a).score);
    expect(soulmateOf(a, b)).toEqual(soulmateOf(a, b));
  });

  it("score always 60–99 with a friendly message", () => {
    for (let m1 = 1; m1 <= 12; m1++)
      for (let m2 = 1; m2 <= 12; m2++) {
        const r = soulmateOf(p(`a${m1}`, m1, 10), p(`b${m2}`, m2, 25));
        expect(r.score).toBeGreaterThanOrEqual(60);
        expect(r.score).toBeLessThanOrEqual(99);
        expect(r.message.length).toBeGreaterThan(10);
        expect(r.pair.length).toBeGreaterThan(10);
      }
  });
});
