import { describe, expect, it } from "vitest";
import {
  type CatalogItem,
  collectionStats,
  emptyProgress,
  parseProgress,
  recordCollected,
  recordDraw,
  syncFromHistory,
  textHash,
} from "./progress";

const draw = (fid: string, day: string, slug = "abcdefghjk") => ({
  fid,
  kikkyo: "daikichi" as const,
  lines: ["焦らなくていい"],
  day,
  slug,
});

describe("recordDraw", () => {
  it("collects a new fortune and the draw day", () => {
    const p = recordDraw(emptyProgress(), draw("f001", "2026-12-01"));
    expect(p.got.f001).toMatchObject({ d: "2026-12-01", last: "2026-12-01", n: 1 });
    expect(p.days).toEqual(["2026-12-01"]);
  });

  it("is safe to repeat for the same result", () => {
    const once = recordDraw(emptyProgress(), draw("f001", "2026-12-01"));
    const twice = recordDraw(once, draw("f001", "2026-12-01"));
    expect(twice).toEqual(once);
  });

  it("counts the same fortune on another day and keeps days sorted", () => {
    let p = recordDraw(emptyProgress(), draw("f001", "2026-12-05", "slug000005"));
    p = recordDraw(p, draw("f002", "2026-12-03"));
    p = recordDraw(p, draw("f001", "2026-12-08", "slug000008"));
    expect(p.got.f001).toMatchObject({ d: "2026-12-05", last: "2026-12-08", n: 2, s: "slug000008" });
    expect(p.days).toEqual(["2026-12-03", "2026-12-05", "2026-12-08"]);
  });

  it("moves the first day back when an older draw is restored", () => {
    let p = recordDraw(emptyProgress(), draw("f001", "2026-12-05"));
    p = recordDraw(p, draw("f001", "2026-11-01"));
    expect(p.got.f001).toMatchObject({ d: "2026-11-01", last: "2026-12-05", n: 2 });
  });
});

describe("parseProgress", () => {
  it("drops broken parts instead of failing", () => {
    const p = parseProgress({
      got: {
        f001: { k: "daikichi", l: ["a"], d: "2026-12-01", last: "2026-12-01", s: "x", n: 1 },
        bad: { k: "unknown" },
        "<script>": { k: "daikichi", l: [], d: "2026-12-01", last: "2026-12-01", s: "x", n: 1 },
      },
      days: ["2026-12-02", "nope", "2026-12-01", "2026-12-02"],
      freezes: "x",
    });
    expect(Object.keys(p.got)).toEqual(["f001"]);
    expect(p.days).toEqual(["2026-12-01", "2026-12-02"]);
    expect(p.freezes).toEqual([]);
    expect(parseProgress(null)).toEqual(emptyProgress());
  });
});

describe("collection", () => {
  it("counts collected fortunes by kikkyo", () => {
    const catalog: CatalogItem[] = [
      { id: "f001", k: "daikichi", seasonal: false, h: "a" },
      { id: "f002", k: "daikyo", seasonal: false, h: "b" },
      { id: "f003", k: "daidaikichi", seasonal: true, h: "c" },
    ];
    const p = recordDraw(emptyProgress(), draw("f001", "2026-12-01"));
    const s = collectionStats(catalog, p);
    expect(s.total).toBe(3);
    expect(s.got).toBe(1);
    expect(s.byKikkyo.daikichi).toEqual({ total: 1, got: 1 });
    expect(s.byKikkyo.daikyo).toEqual({ total: 1, got: 0 });
  });

  it("text hash is stable and tells fortunes apart", () => {
    expect(textHash(["焦らなくていい", "届いてる"])).toBe(textHash(["焦らなくていい", "届いてる"]));
    expect(textHash(["a", "bc"])).not.toBe(textHash(["ab", "c"]));
  });
});

describe("syncFromHistory", () => {
  it("uses the id when present and the text fingerprint for old entries", () => {
    const catalog: CatalogItem[] = [
      { id: "f001", k: "daikichi", seasonal: false, h: textHash(["あ", "い"]) },
      { id: "f002", k: "daikyo", seasonal: false, h: textHash(["う"]) },
    ];
    const p = syncFromHistory(
      emptyProgress(),
      [
        { slug: "aaaaaaaaaa", day: "2026-12-01", kikkyo: "daikichi", lines: ["あ", "い"] },
        { slug: "bbbbbbbbbb", day: "2026-12-02", kikkyo: "daikyo", lines: ["う"], fid: "f002" },
        { slug: "cccccccccc", day: "2026-12-03", kikkyo: "daikyo", lines: ["removed fortune"] },
      ],
      catalog,
    );
    expect(Object.keys(p.got).toSorted()).toEqual(["f001", "f002"]);
    // An unknown fortune still counts as a draw day for streaks
    expect(p.days).toEqual(["2026-12-01", "2026-12-02", "2026-12-03"]);
  });
});

describe("recordCollected (seasonal, Hook B)", () => {
  it("collects without touching draw days or streaks", () => {
    const p = recordCollected(emptyProgress(), { ...draw("xmas01", "2026-12-24"), slug: "" });
    expect(p.got.xmas01.s).toBe("");
    expect(p.days).toEqual([]);
    const again = recordCollected(p, { ...draw("xmas01", "2026-12-24"), slug: "" });
    expect(again.got.xmas01.n).toBe(1);
  });
});
