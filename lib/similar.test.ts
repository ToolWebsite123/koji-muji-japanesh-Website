import { describe, expect, it } from "vitest";
import { findSimilar, similarity } from "./similar";

const items = [
  { id: 1, title: "ダークモードを追加して", body: "夜に見るとまぶしいので" },
  { id: 2, title: "おみくじの言葉をふやしてほしい", body: "毎日ちがう言葉が読みたい" },
  { id: 3, title: "カレンダーに大安を表示", body: "" },
];

describe("similar ideas", () => {
  it("finds the same idea in other words (katakana/hiragana too)", () => {
    expect(findSimilar("だーくもーどがほしい", items).map((i) => i.id)).toEqual([1]);
    expect(findSimilar("言葉をもっとふやして", items).map((i) => i.id)).toEqual([2]);
  });
  it("common request words alone do not match", () => {
    expect(findSimilar("〇〇がほしいです", items)).toEqual([]);
    expect(similarity("ほしい", "ダークモードがほしい")).toBe(0);
  });
});
