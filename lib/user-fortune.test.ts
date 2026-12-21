import { describe, expect, it } from "vitest";
import {
  checkUserFortuneBody,
  hasGuaranteeWording,
  normalizeUserFortuneBody,
  parseUserFortuneId,
  parseUserFortuneSituations,
  userFortuneBodyHash,
  userFortuneHref,
  USER_FORTUNE_GENDER_SUITS,
} from "./user-fortune";
import { KIKKYO_ORDER } from "./kikkyo";

describe("user fortune rules (Group D item 4)", () => {
  it("message: 5-60 graphemes total across up to 3 lines", () => {
    expect(checkUserFortuneBody("あいうえ")).toBe("too_short");
    expect(checkUserFortuneBody("あいうえお")).toBeNull();
    // 60 total over 3 lines is OK; 61 total is not, even split over lines
    expect(checkUserFortuneBody(`${"あ".repeat(20)}\n${"い".repeat(20)}\n${"う".repeat(20)}`)).toBeNull();
    expect(checkUserFortuneBody(`${"あ".repeat(21)}\n${"い".repeat(20)}\n${"う".repeat(20)}`)).toBe("too_long");
    expect(checkUserFortuneBody("一\n二\n三\n四行目です")).toBe("too_many_lines");
    // graphemes, not UTF-16 units: 60 emoji pass
    expect(checkUserFortuneBody("🌸".repeat(30) + "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほ")).toBeNull();
  });

  it("spam shape and control characters are rejected", () => {
    expect(checkUserFortuneBody("ああああああああ")).toBe("bad_shape");
    expect(checkUserFortuneBody("！！！！！")).toBe("bad_shape");
    expect(checkUserFortuneBody("こんにちは\u0007世界です")).toBe("bad_shape");
  });

  it("normalises line breaks and drops blank lines", () => {
    expect(normalizeUserFortuneBody("  一行目 \r\n\r\n 二行目  ")).toBe("一行目\n二行目");
  });

  it("guarantee wording is flagged, kind wording is not", () => {
    expect(hasGuaranteeWording("必ず叶うから大丈夫")).toBe(true);
    expect(hasGuaranteeWording("絶対にうまくいくよ")).toBe(true);
    expect(hasGuaranteeWording("今日の笑顔が、明日の力になる")).toBe(false);
  });

  it("duplicate hash folds kana, punctuation and spaces", async () => {
    const a = await userFortuneBodyHash("サクラ、さく。");
    const b = await userFortuneBodyHash("さくら さく");
    expect(a).toBe(b);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await userFortuneBodyHash("別の言葉です")).not.toBe(a);
  });

  it("situations: allowlist, de-duplicated, capped at 4", () => {
    expect(parseUserFortuneSituations(["kataomoi", "kataomoi", "deai"])).toEqual(["kataomoi", "deai"]);
    expect(parseUserFortuneSituations('["koukaichu"]')).toEqual(["koukaichu"]);
    expect(parseUserFortuneSituations(["secret"])).toBeNull();
    expect(parseUserFortuneSituations(["kataomoi", "deai", "koukaichu", "fukuen", "kenka"])).toBeNull();
    expect(parseUserFortuneSituations(undefined)).toEqual([]);
  });

  it("7 levels and gender suits; u[id] href/id round-trip", () => {
    expect(KIKKYO_ORDER).toHaveLength(7);
    expect(USER_FORTUNE_GENDER_SUITS.map((g) => g.id)).toEqual(["everyone", "female", "male", "other"]);
    expect(userFortuneHref(12)).toBe("/kotoba/u12");
    expect(parseUserFortuneId("u12")).toBe(12);
    expect(parseUserFortuneId("f001")).toBeNull();
    expect(parseUserFortuneId("u0")).toBeNull();
    expect(parseUserFortuneId("u12x")).toBeNull();
  });
});
