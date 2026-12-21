import { describe, expect, it } from "vitest";
import { aishoNameError, AISHO_NAME_MAX } from "./aisho";
import { checkNickname } from "./ng-words";
import { charCount, NICKNAME_MAX } from "./profile";
import { SOULMATE_NAME_MAX } from "./soulmate";
import { NICKNAME_MAX as UGC_NICKNAME_MAX } from "./ugc";

describe("nickname limit: 16 graphemes everywhere (Group C item 21)", () => {
  it("counts grapheme clusters, not code points or UTF-16 units", () => {
    expect(charCount("ゆい")).toBe(2);
    expect(charCount("👨‍👩‍👧‍👦")).toBe(1); // ZWJ family emoji
    expect(charCount("🇯🇵")).toBe(1); // flag
    expect(charCount("が")).toBe(1); // か + combining dakuten
    expect(charCount("😀".repeat(16))).toBe(16);
  });

  it("draw/aisho/soulmate/ugc all share the 16 limit", () => {
    expect(NICKNAME_MAX).toBe(16);
    expect(AISHO_NAME_MAX).toBe(16);
    expect(SOULMATE_NAME_MAX).toBe(16);
    expect(UGC_NICKNAME_MAX).toBe(16);
    const sixteen = "あ".repeat(16);
    const seventeen = "あ".repeat(17);
    expect(checkNickname(sixteen)).toBeNull();
    expect(checkNickname(seventeen)).toBe("too_long");
    expect(aishoNameError(sixteen)).toBeNull();
    expect(aishoNameError(seventeen)).toBe("too_long");
    // 16 emoji are 32 UTF-16 units but 16 graphemes: allowed
    expect(checkNickname("😀".repeat(16))).toBeNull();
    expect(checkNickname("😀".repeat(17))).toBe("too_long");
  });
});
