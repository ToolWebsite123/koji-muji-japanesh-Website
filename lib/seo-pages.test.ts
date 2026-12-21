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
  it("kotoba/worry indexing flags are on (owner change 2026-12-21 cancelled the noindex) and worry is in the sitemap list", () => {
    expect(KOTOBA_INDEXABLE).toBe(true);
    expect(WORRY_INDEXABLE).toBe(true);
    expect(INDEXED_PAGES.filter((p) => p.path === "/worry" || p.path.startsWith("/worry/"))).toHaveLength(8);
    expect(INDEXED_PAGES.some((p) => p.path === "/kotoba")).toBe(true);
  });
});
