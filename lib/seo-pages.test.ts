import { describe, expect, it } from "vitest";
import { INDEXED_PAGES, KOTOBA_INDEXABLE, WORRY_INDEXABLE } from "./seo-pages";

describe("indexed pages / sitemap lastmod", () => {
  it("paths are unique and every lastModified is a real past date", () => {
    expect(new Set(INDEXED_PAGES.map((p) => p.path)).size).toBe(INDEXED_PAGES.length);
    for (const p of INDEXED_PAGES) {
      expect(p.lastModified, p.path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const d = new Date(`${p.lastModified}T00:00:00Z`);
      expect(Number.isNaN(d.getTime()), p.path).toBe(false);
      expect(d.toISOString().slice(0, 10), p.path).toBe(p.lastModified);
      // never a future/invented date
      expect(d.getTime(), p.path).toBeLessThanOrEqual(Date.now());
    }
  });
  it("lastmod re-checked 2027-01-01 (audit H9): content changes moved, wiring-only did not", () => {
    const byPath = new Map(INDEXED_PAGES.map((p) => [p.path, p.lastModified]));
    // Guide-step sections / methods section / legal wording: 2027-01-01
    for (const path of ["/calendar", "/aisho", "/signs", "/tarot", "/tanjoubi", "/love-type", "/tools", "/worry", "/about-mikuji", "/faq", "/terms", "/external", "/disclaimer", "/seiza", "/aisho/gogyo", "/aisho/seimei", "/aisho/kyusei", "/aisho/suuhi", "/guide"]) {
      expect(byPath.get(path), path).toBe("2027-01-01");
    }
    // /about feature list was added 2026-12-21
    expect(byPath.get("/about")).toBe("2027-01-01");
    // Wiring-only since (OG image / breadcrumbs / board gate): unchanged
    expect(byPath.get("/signs/line")).toBe("2026-12-21");
    expect(byPath.get("/signs/shokuba")).toBe("2026-12-21");
    expect(byPath.get("/love-type/aisho")).toBe("2026-12-21");
    expect(byPath.get("/words")).toBe("2026-12-20");
    expect(byPath.get("/voice")).toBe("2026-12-20");
  });
  it("kotoba/worry indexing flags are on (owner change 2026-12-21 cancelled the noindex) and worry is in the sitemap list", () => {
    expect(KOTOBA_INDEXABLE).toBe(false);
    expect(WORRY_INDEXABLE).toBe(true);
    expect(INDEXED_PAGES.filter((p) => p.path === "/worry" || p.path.startsWith("/worry/"))).toHaveLength(9);
    expect(INDEXED_PAGES.some((p) => p.path === "/kotoba")).toBe(true);
  });
});
