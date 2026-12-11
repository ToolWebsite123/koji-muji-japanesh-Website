import { describe, expect, it } from "vitest";
import { FORTUNES } from "./fortunes";
import {
  filterKotoba,
  getKotoba,
  KOTOBA_IDS,
  KOTOBA_PAGE_SIZE,
  kotobaDescription,
  kotobaHref,
  kotobaStatuses,
  kotobaTitle,
  parseKotobaFilter,
  similarKotoba,
} from "./kotoba";

describe("恋みくじの言葉 (/kotoba)", () => {
  it("has one page per fortune message with unique ids", () => {
    expect(KOTOBA_IDS.length).toBe(FORTUNES.length);
    expect(new Set(KOTOBA_IDS).size).toBe(KOTOBA_IDS.length);
    expect(getKotoba("nope")).toBeUndefined();
  });

  it("titles are unique and descriptions are short", () => {
    const titles = new Set(FORTUNES.map(kotobaTitle));
    // Two messages may share the same words only if their level differs, which is part of the title
    expect(titles.size).toBe(FORTUNES.length);
    for (const f of FORTUNES) expect(kotobaDescription(f).length).toBeLessThanOrEqual(110);
  });

  it("similar messages: 3, never itself, sharing a love situation when the message has one", () => {
    for (const f of FORTUNES.slice(0, 60)) {
      const s = similarKotoba(f);
      expect(s).toHaveLength(3);
      expect(s.map((x) => x.id)).not.toContain(f.id);
      if (f.tags.status?.length) expect(s[0].tags.status?.some((t) => f.tags.status!.includes(t))).toBe(true);
    }
    expect(similarKotoba(FORTUNES[5]).map((x) => x.id)).toEqual(similarKotoba(FORTUNES[5]).map((x) => x.id));
  });

  it("filters by level and status (untagged messages count for every status)", () => {
    const daikyo = filterKotoba({ kikkyo: "daikyo", status: null, page: 1 });
    expect(daikyo.total).toBe(FORTUNES.filter((f) => f.kikkyo === "daikyo").length);
    expect(daikyo.items.every((f) => f.kikkyo === "daikyo")).toBe(true);
    const fukuen = filterKotoba({ kikkyo: null, status: "fukuen", page: 1 });
    expect(fukuen.items.every((f) => !f.tags.status?.length || f.tags.status.includes("fukuen"))).toBe(true);
    const all = filterKotoba({ kikkyo: null, status: null, page: 99 });
    expect(all.page).toBe(all.pages);
    expect(all.pages).toBe(Math.ceil(FORTUNES.length / KOTOBA_PAGE_SIZE));
  });

  it("ignores unknown filter values and builds clean links", () => {
    expect(parseKotobaFilter({ kikkyo: "x", status: "y", page: "-3" })).toEqual({ kikkyo: null, status: null, page: 1 });
    expect(parseKotobaFilter({ kikkyo: "daikichi", status: "kataomoi", page: "2" })).toEqual({ kikkyo: "daikichi", status: "kataomoi", page: 2 });
    expect(kotobaHref({})).toBe("/kotoba");
    expect(kotobaHref({ kikkyo: "kichi", page: 1 })).toBe("/kotoba?kikkyo=kichi");
    expect(kotobaHref({ status: "deai", page: 3 })).toBe("/kotoba?status=deai&page=3");
  });

  it("status labels come from the 17 love statuses", () => {
    const f = FORTUNES.find((x) => x.tags.status?.includes("kidoku-through"))!;
    expect(kotobaStatuses(f).map((s) => s.label)).toContain("既読スルー中");
  });
});
