import { describe, expect, it } from "vitest";
import { STAR_SIGNS, compatibilityMark, isValidBirthday, signForBirthday } from "./tanjoubi";

describe("tanjoubi star signs", () => {
  it("has 12 signs with original texts", () => {
    expect(STAR_SIGNS).toHaveLength(12);
    for (const sign of STAR_SIGNS) {
      expect(sign.tendency.length).toBeGreaterThan(40);
      expect(sign.advice.length).toBeGreaterThan(30);
    }
  });

  it("maps every valid birthday to exactly one sign, deterministically", () => {
    const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (let month = 1; month <= 12; month++) {
      for (let day = 1; day <= days[month - 1]; day++) {
        const sign = signForBirthday(month, day);
        expect(sign, `${month}/${day}`).not.toBeNull();
        expect(signForBirthday(month, day)).toBe(sign);
      }
    }
  });

  it("handles sign boundaries and the new-year wrap", () => {
    expect(signForBirthday(3, 20)?.id).toBe("pisces");
    expect(signForBirthday(3, 21)?.id).toBe("aries");
    expect(signForBirthday(12, 21)?.id).toBe("sagittarius");
    expect(signForBirthday(12, 22)?.id).toBe("capricorn");
    expect(signForBirthday(1, 19)?.id).toBe("capricorn");
    expect(signForBirthday(1, 20)?.id).toBe("aquarius");
    expect(signForBirthday(2, 29)?.id).toBe("pisces");
  });

  it("rejects impossible dates", () => {
    expect(isValidBirthday(2, 30)).toBe(false);
    expect(isValidBirthday(4, 31)).toBe(false);
    expect(isValidBirthday(13, 1)).toBe(false);
    expect(signForBirthday(2, 31)).toBeNull();
  });

  it("compatibility marks are symmetric and never a bad verdict", () => {
    for (const a of STAR_SIGNS) {
      for (const b of STAR_SIGNS) {
        expect(compatibilityMark(a, b)).toBe(compatibilityMark(b, a));
        expect(["◎", "○", "△"]).toContain(compatibilityMark(a, b));
      }
    }
  });
});
