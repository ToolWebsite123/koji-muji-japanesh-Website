import { describe, expect, it } from "vitest";
import { FORTUNES } from "./fortunes";
import { drawShinnen, isShinnenSeason, MONTH_THEME, parseShinnenSaved, shinnenPool, shinnenYear } from "./shinnen";

// JST midnight of a date, as epoch ms
const jst = (s: string) => Date.parse(`${s}T00:00:00+09:00`);

describe("新年恋みくじ", () => {
  it("December belongs to the next year; season is Dec 15 – Jan 31 JST", () => {
    expect(shinnenYear(jst("2026-12-11"))).toBe(2027);
    expect(shinnenYear(jst("2027-01-20"))).toBe(2027);
    expect(shinnenYear(jst("2027-06-01"))).toBe(2027);
    expect(isShinnenSeason(jst("2026-12-14"))).toBe(false);
    expect(isShinnenSeason(jst("2026-12-15"))).toBe(true);
    expect(isShinnenSeason(jst("2027-01-31"))).toBe(true);
    expect(isShinnenSeason(jst("2027-02-01"))).toBe(false);
    // 23:30 UTC on Dec 14 is already Dec 15 in Japan
    expect(isShinnenSeason(Date.parse("2026-12-14T15:30:00Z"))).toBe(true);
  });

  it("the year pool is the same on every call and small", () => {
    const a = shinnenPool(2027, FORTUNES);
    expect(shinnenPool(2027, FORTUNES)).toEqual(a);
    expect(a.main.length).toBeLessThanOrEqual(56);
    expect(a.tips.length).toBe(48);
    expect(new Set([...a.main, ...a.tips].map((m) => m.id)).size).toBe(a.main.length + a.tips.length);
    expect(JSON.stringify(a).length).toBeLessThan(40_000);
  });

  it("same seed → same fortune; 12 months with 3 best and 2 rest months", () => {
    const pool = shinnenPool(2027, FORTUNES);
    const r = drawShinnen(pool, 12345);
    expect(drawShinnen(pool, 12345)).toEqual(r);
    expect(r.months).toHaveLength(12);
    expect(r.months.filter((m) => m.mark === "best")).toHaveLength(3);
    expect(r.months.filter((m) => m.mark === "rest")).toHaveLength(2);
    expect(r.bestMonths).toEqual(r.months.filter((m) => m.mark === "best").map((m) => m.month));
    for (const m of r.months) {
      expect(m.theme).toBe(MONTH_THEME[m.month - 1]);
      expect(m.tip.length).toBeGreaterThan(3);
    }
  });

  it("good levels come much more often than 大凶", () => {
    const pool = shinnenPool(2027, FORTUNES);
    const count: Record<string, number> = {};
    for (let s = 1; s <= 2000; s++) {
      const k = drawShinnen(pool, s).main.kikkyo;
      count[k] = (count[k] ?? 0) + 1;
    }
    expect(count.daikichi).toBeGreaterThan(count.daikyo * 3);
    expect(count.daikyo ?? 0).toBeGreaterThan(0);
  });

  it("reads only well-formed saved data", () => {
    expect(parseShinnenSaved('{"year":2027,"seed":42}')).toEqual({ year: 2027, seed: 42 });
    expect(parseShinnenSaved("{bad")).toBeNull();
    expect(parseShinnenSaved('{"year":"2027"}')).toBeNull();
    expect(parseShinnenSaved(null)).toBeNull();
  });
});

describe("新年 banner", () => {
  it("renders only in the season", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: ShinnenBanner } = await import("../components/ShinnenBanner");
    expect(renderToStaticMarkup(ShinnenBanner({ nowMs: jst("2026-12-20") }))).toContain("2027年 新年恋みくじ");
    expect(renderToStaticMarkup(ShinnenBanner({ nowMs: jst("2027-01-31") }))).toContain('href="/shinnen"');
    expect(ShinnenBanner({ nowMs: jst("2026-12-11") })).toBeNull();
    expect(ShinnenBanner({ nowMs: jst("2027-02-01") })).toBeNull();
  });
});
