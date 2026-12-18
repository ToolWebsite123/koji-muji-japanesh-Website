import { describe, expect, it } from "vitest";
import { FORTUNES } from "./fortunes";
import { clampCount, newPrintSeed, parseSeed, pickPrintSlips, PRINT_DEFAULT, PRINT_MAX, PRINT_MIN, printSlipsPath, toPages } from "./print";

describe("印刷できる恋みくじ", () => {
  it("count is kept between 10 and 100", () => {
    expect(clampCount("5")).toBe(PRINT_MIN);
    expect(clampCount("250")).toBe(PRINT_MAX);
    expect(clampCount("42")).toBe(42);
    expect(clampCount("abc")).toBe(PRINT_DEFAULT);
    expect(clampCount(undefined)).toBe(PRINT_DEFAULT);
  });

  it("seed: positive integers only", () => {
    expect(parseSeed("123")).toBe(123);
    expect(parseSeed("-1")).toBeNull();
    expect(parseSeed("x")).toBeNull();
    expect(parseSeed(String(2 ** 31))).toBeNull();
  });

  it("same seed → same slips; all different messages; a mix of levels", () => {
    const a = pickPrintSlips(100, 777, FORTUNES);
    expect(pickPrintSlips(100, 777, FORTUNES)).toEqual(a);
    expect(a).toHaveLength(100);
    expect(new Set(a.map((s) => s.id)).size).toBe(100);
    expect(new Set(a.map((s) => s.kikkyo)).size).toBeGreaterThanOrEqual(5);
    expect(pickPrintSlips(10, 778, FORTUNES)).not.toEqual(a.slice(0, 10));
  });

  it("lazy fetch: fresh seeds always parse, and the slips URL carries count + seed", () => {
    for (let i = 0; i < 50; i++) expect(parseSeed(String(newPrintSeed()))).not.toBeNull();
    expect(printSlipsPath(30, 99)).toBe("/api/print?n=30&s=99");
  });

  it("9 slips per A4 page", () => {
    expect(toPages(Array.from({ length: 30 }, (_, i) => i)).map((p) => p.length)).toEqual([9, 9, 9, 3]);
    expect(toPages(Array.from({ length: 100 }, (_, i) => i))).toHaveLength(12);
  });
});
