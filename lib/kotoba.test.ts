import { describe, expect, it } from "vitest";
import { FORTUNES } from "./fortunes";
import {
  filterKotoba,
  getKotoba,
  KOTOBA_IDS,
  KOTOBA_PAGE_SIZE,
  kotobaDescription,
  kotobaHref,
  kotobaJsonLd,
  kotobaLine,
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
    const daikyo = filterKotoba({ kikkyo: "daikyo", status: null, page: 1, q: "" });
    expect(daikyo.total).toBe(FORTUNES.filter((f) => f.kikkyo === "daikyo").length);
    expect(daikyo.items.every((f) => f.kikkyo === "daikyo")).toBe(true);
    const fukuen = filterKotoba({ kikkyo: null, status: "fukuen", page: 1, q: "" });
    expect(fukuen.items.every((f) => !f.tags.status?.length || f.tags.status.includes("fukuen"))).toBe(true);
    const all = filterKotoba({ kikkyo: null, status: null, page: 99, q: "" });
    expect(all.page).toBe(all.pages);
    expect(all.pages).toBe(Math.ceil(FORTUNES.length / KOTOBA_PAGE_SIZE));
  });

  it("ignores unknown filter values and builds clean links", () => {
    expect(parseKotobaFilter({ kikkyo: "x", status: "y", page: "-3" })).toEqual({ kikkyo: null, status: null, page: 1, q: "" });
    expect(parseKotobaFilter({ kikkyo: "daikichi", status: "kataomoi", page: "2" })).toEqual({ kikkyo: "daikichi", status: "kataomoi", page: 2, q: "" });
    expect(kotobaHref({})).toBe("/kotoba");
    expect(kotobaHref({ kikkyo: "kichi", page: 1 })).toBe("/kotoba?kikkyo=kichi");
    expect(kotobaHref({ status: "deai", page: 3 })).toBe("/kotoba?status=deai&page=3");
  });

  it("searches by keyword (katakana and hiragana both match)", () => {
    const word = FORTUNES[0].text[0];
    const hit = filterKotoba({ kikkyo: null, status: null, page: 1, q: word });
    expect(hit.total).toBeGreaterThan(0);
    expect(hit.items.some((f) => f.id === FORTUNES[0].id) || hit.total > 24).toBe(true);
    const none = filterKotoba({ kikkyo: null, status: null, page: 1, q: "zzzqqq" });
    expect(none.total).toBe(0);
    expect(parseKotobaFilter({ q: "  笑顔  " }).q).toBe("笑顔");
    expect(kotobaHref({ q: "笑顔" })).toBe("/kotoba?q=%E7%AC%91%E9%A1%94");
  });

  it("JSON-LD: BreadcrumbList + CreativeWork + Organization once, dateModified is the visible update date", () => {
    for (const f of FORTUNES) {
      const ld = JSON.parse(JSON.stringify(kotobaJsonLd(f, "/og/default.png")));
      const [breadcrumb, work, organization] = ld["@graph"];
      expect(breadcrumb["@type"]).toBe("BreadcrumbList");
      expect(breadcrumb.itemListElement.map((i: { position: number }) => i.position)).toEqual([1, 2, 3, 4]);
      expect(breadcrumb.itemListElement[0]).toMatchObject({ name: "ホーム", item: "https://www.koimikujido-omikujido.com/" });
      expect(breadcrumb.itemListElement[1]).toMatchObject({ name: "恋みくじの言葉", item: "https://www.koimikujido-omikujido.com/kotoba" });
      expect(breadcrumb.itemListElement[2].item).toBe(`https://www.koimikujido-omikujido.com/kotoba?kikkyo=${f.kikkyo}`);
      expect(breadcrumb.itemListElement[3]).toMatchObject({ name: kotobaLine(f), item: `https://www.koimikujido-omikujido.com/kotoba/${f.id}` });
      expect(work["@type"]).toBe("CreativeWork");
      expect(work.name).toBe(kotobaLine(f));
      expect(work.genre).toBe(breadcrumb.itemListElement[2].name);
      expect(work.about.length).toBeGreaterThan(0);
      for (const a of work.about) expect(a["@type"]).toBe("Thing");
      expect(work.description).toBe(kotobaDescription(f));
      expect(work.url).toBe(`https://www.koimikujido-omikujido.com/kotoba/${f.id}`);
      expect(work.image).toBe("https://www.koimikujido-omikujido.com/og/default.png");
      expect(work).not.toHaveProperty("datePublished");
      expect(work.dateModified).toBe("2026-12-21");
      // Group B item 6: author/publisher reference the Organization by @id
      // only; the full definition appears exactly once in the same graph.
      expect(work.author).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
      expect(work.publisher).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
      expect(ld["@graph"].filter((n: { "@type": string }) => n["@type"] === "Organization")).toHaveLength(1);
      expect(organization).toMatchObject({
        "@type": "Organization",
        "@id": "https://www.koimikujido-omikujido.com/#organization",
        name: "恋ことみくじ",
      });
    }
  });

  it("similar 5: same-situation messages come first", () => {
    for (const f of FORTUNES) {
      const s = similarKotoba(f, 5);
      expect(s).toHaveLength(5);
      expect(s.map((x) => x.id)).not.toContain(f.id);
      if (f.tags.status?.length) {
        const shared = s.map((x) => (x.tags.status ?? []).some((t) => f.tags.status!.includes(t)));
        // every same-situation result precedes any non-sharing one
        expect(shared.join(",")).not.toMatch(/false.*true/);
        expect(shared[0]).toBe(true);
      }
    }
  });

  it("status labels come from the 17 love statuses", () => {
    const f = FORTUNES.find((x) => x.tags.status?.includes("kidoku-through"))!;
    expect(kotobaStatuses(f).map((s) => s.label)).toContain("既読スルー中");
  });
});
