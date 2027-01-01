import { describe, expect, it } from "vitest";
import {
  AISHO_METHODS,
  AISHO_METHOD_DISCLAIMER,
  aishoMethodMeta,
  aishoMethodResult,
  gogyoElementOf,
  gogyoRelation,
  kyuseiStarOf,
  seimeiNumberOf,
  suuhiNumberOf,
  type AishoMethodId,
} from "./aisho-methods";

const BD_A = "2008-04-03";
const BD_B = "2007-11-20";

describe("相性の見方いろいろ (Phase D)", () => {
  it("four methods, each with its own path and input kind", () => {
    expect(AISHO_METHODS.map((m) => m.id)).toEqual(["gogyo", "seimei", "kyusei", "suuhi"]);
    expect(new Set(AISHO_METHODS.map((m) => m.path)).size).toBe(4);
    for (const m of AISHO_METHODS) {
      expect(m.path).toBe(`/aisho/${m.id}`);
      expect(m.howItWorks.length).toBeGreaterThan(30);
      expect(aishoMethodMeta(m.id)).toBe(m);
    }
    expect(aishoMethodMeta("seimei").inputKind).toBe("name");
    expect(AISHO_METHOD_DISCLAIMER).toContain("目安");
    expect(AISHO_METHOD_DISCLAIMER).toContain("送信も保存もされません");
  });

  it("五行: year stem element and relations", () => {
    // 2024 甲辰 = 木, 2026 丙午 = 火, 2008 戊子 = 土, 2010 庚寅 = 金, 2012 壬辰 = 水
    expect(gogyoElementOf("2024-06-01")).toBe("wood");
    expect(gogyoElementOf("2026-06-01")).toBe("fire");
    expect(gogyoElementOf(BD_A)).toBe("earth");
    expect(gogyoElementOf("2010-06-01")).toBe("metal");
    expect(gogyoElementOf("2012-06-01")).toBe("water");
    expect(gogyoRelation("wood", "fire")).toBe("nourish");
    expect(gogyoRelation("fire", "wood")).toBe("nourish");
    expect(gogyoRelation("water", "wood")).toBe("nourish");
    expect(gogyoRelation("wood", "wood")).toBe("same");
    expect(gogyoRelation("wood", "earth")).toBe("control");
    expect(gogyoRelation("fire", "water")).toBe("control");
  });

  it("九星: 本命星 from birth year, with the 立春 boundary", () => {
    expect(kyuseiStarOf("2024-06-01").name).toBe("三碧木星");
    expect(kyuseiStarOf("2000-06-01").name).toBe("九紫火星");
    expect(kyuseiStarOf("2017-06-01").name).toBe("一白水星");
    // Before Feb 4 counts as the previous year
    expect(kyuseiStarOf("2024-02-03").name).toBe(kyuseiStarOf("2023-06-01").name);
    expect(kyuseiStarOf("2024-02-04").name).toBe("三碧木星");
    const stars = new Set<string>();
    for (let y = 1990; y < 2000; y++) stars.add(kyuseiStarOf(`${y}-06-01`).name);
    expect(stars.size).toBeGreaterThan(7);
  });

  it("数秘: digit sum, master numbers kept", () => {
    expect(suuhiNumberOf("2000-01-01")).toBe(4); // 2+1+1
    expect(suuhiNumberOf("1990-05-17")).toBe(5); // 1+9+9+0+5+1+7=32 -> 5
    expect(suuhiNumberOf("2000-09-01")).toBe(3); // 2+9+1=12 -> 3
    // 2009-01-01: 2+9+1+1=13 -> 4; find an 11 and a 22 by construction
    expect(suuhiNumberOf("2000-08-01")).toBe(11); // 2+8+1=11
    expect(suuhiNumberOf("1999-09-04")).toBe(5); // 1+9+9+9+9+4=41 -> 5
    expect(suuhiNumberOf("2009-09-02")).toBe(22); // 2+9+9+2=22, kept as a master number
  });

  it("姓名: same name, same number, however written", () => {
    expect(seimeiNumberOf("さくら")).toBe(seimeiNumberOf("サクラ"));
    expect(seimeiNumberOf(" さくら ")).toBe(seimeiNumberOf("さくら"));
    expect(seimeiNumberOf("ＡＢＣ")).toBe(seimeiNumberOf("abc"));
    for (const name of ["さくら", "はると", "ゆい", "そら", "みお"]) {
      const n = seimeiNumberOf(name);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(9);
    }
  });

  it("every method: deterministic, order-free percent in a gentle band", () => {
    const cases: { method: AishoMethodId; a: object; b: object }[] = [
      { method: "gogyo", a: { birthday: BD_A }, b: { birthday: BD_B } },
      { method: "seimei", a: { name: "さくら" }, b: { name: "はると" } },
      { method: "kyusei", a: { birthday: BD_A }, b: { birthday: BD_B } },
      { method: "suuhi", a: { birthday: BD_A }, b: { birthday: BD_B } },
    ];
    for (const { method, a, b } of cases) {
      const r = aishoMethodResult(method, a, b);
      expect(r).not.toBeNull();
      expect(aishoMethodResult(method, a, b)).toEqual(r);
      // Swapping the two people keeps the percent (labels follow input order)
      expect(aishoMethodResult(method, b, a)?.percent).toBe(r?.percent);
      expect(r?.percent).toBeGreaterThanOrEqual(66);
      expect(r?.percent).toBeLessThanOrEqual(97);
      expect(r?.bandLabel).toContain("目安");
      expect(r?.title.length).toBeGreaterThan(5);
      expect(r?.text.length).toBeGreaterThan(50);
      expect(r?.tip.length).toBeGreaterThan(5);
      expect(r?.labels).toHaveLength(2);
      expect(r?.text).not.toMatch(/必ず|絶対|保証|相性が悪い|別れたほうが/);
    }
  });

  it("percent varies across pairs and never drops into a harsh band", () => {
    const percents = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const bd = `${1990 + i}-${String((i % 12) + 1).padStart(2, "0")}-15`;
      for (const method of ["gogyo", "kyusei", "suuhi"] as const) {
        const r = aishoMethodResult(method, { birthday: bd }, { birthday: BD_B });
        expect(r?.percent).toBeGreaterThanOrEqual(66);
        expect(r?.percent).toBeLessThanOrEqual(97);
        if (r) percents.add(r.percent);
      }
    }
    expect(percents.size).toBeGreaterThan(10);
  });

  it("missing or malformed input gives null, not a half-made result", () => {
    expect(aishoMethodResult("gogyo", {}, { birthday: BD_B })).toBeNull();
    expect(aishoMethodResult("gogyo", { birthday: "2008/04/03" }, { birthday: BD_B })).toBeNull();
    expect(aishoMethodResult("kyusei", { birthday: BD_A }, {})).toBeNull();
    expect(aishoMethodResult("suuhi", { birthday: "" }, { birthday: "" })).toBeNull();
    expect(aishoMethodResult("seimei", { name: " " }, { name: "はると" })).toBeNull();
    expect(aishoMethodResult("seimei", { name: "さくら" }, {})).toBeNull();
  });
});
