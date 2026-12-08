import { describe, expect, it } from "vitest";
import { checkUgcText, needsCare } from "./ugc-check";

describe("checkUgcText", () => {
  it("allows normal text", () => {
    for (const t of [
      "ダークモードがほしいです",
      "少しねむいけど、こころすっきりしました",
      "大安の日がわかるカレンダーがうれしい",
      "LINEで送れるボタンがほしい",
      "2026年12月8日にひいた大吉がうれしかった",
      "オンラインで話す機会がふえました",
    ]) {
      expect(checkUgcText(t), t).toBeNull();
    }
  });
  it("blocks URLs", () => {
    expect(checkUgcText("https://example.com 見て")).toBe("url");
    expect(checkUgcText("ｗｗｗ．ｅｘａｍｐｌｅ．ｊｐ")).toBe("url");
    expect(checkUgcText("koikoto.xyz にきてね")).toBe("url");
  });
  it("blocks emails and phone numbers", () => {
    expect(checkUgcText("連絡は abc.def@example.co.jp まで")).toBe("email");
    expect(checkUgcText("090-1234-5678")).toBe("phone");
    expect(checkUgcText("０９０１２３４５６７８")).toBe("phone");
    expect(checkUgcText("03 1234 5678")).toBe("phone");
  });
  it("blocks LINE IDs and contact swapping", () => {
    expect(checkUgcText("LINE ID: koi_love22")).toBe("sns");
    expect(checkUgcText("ラインはkoilove です")).toBe("sns");
    expect(checkUgcText("インスタ @koikoto")).toBe("sns");
    expect(checkUgcText("ライン交換しよ")).toBe("sns");
    expect(checkUgcText("DMください")).toBe("sns");
  });
  it("blocks NG words, also in katakana", () => {
    expect(checkUgcText("あいつ死ね")).toBe("ng_word");
    expect(checkUgcText("キモいって言われた")).toBe("ng_word");
  });
  it("self-harm is care, not an NG error", () => {
    expect(checkUgcText("もう死にたい")).toBeNull();
    expect(needsCare("もう死にたい")).toBe(true);
    expect(needsCare("明日がたのしみ")).toBe(false);
  });
});
