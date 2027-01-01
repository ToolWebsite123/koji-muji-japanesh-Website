import { describe, expect, it } from "vitest";
import { COLUMNS, COLUMNS_UPDATED, getColumn } from "./columns";

describe("COLUMNS", () => {
  it("seasonal 7 + result-items 1, one keyword per page", () => {
    expect(COLUMNS).toHaveLength(8);
    expect(COLUMNS.filter((c) => c.category === "季節のコラム")).toHaveLength(7);
    expect(COLUMNS.filter((c) => c.category === "結果の読み方")).toHaveLength(1);
    // Cannibalization guard: slug, keyword, title and meta are all unique.
    for (const key of ["slug", "keyword", "title", "metaTitle", "metaDescription"] as const) {
      expect(new Set(COLUMNS.map((c) => c[key])).size).toBe(COLUMNS.length);
    }
    // Seasonal columns are guides, not 占い pages (/season owns those).
    for (const c of COLUMNS.filter((c) => c.category === "季節のコラム")) {
      expect(c.keyword).not.toContain("占い");
      expect(c.metaTitle).not.toContain("占い");
    }
  });

  it("every column has a full original body and FAQ", () => {
    for (const c of COLUMNS) {
      expect(c.slug).toMatch(/^[a-z0-9-]+$/);
      expect(c.lead.length).toBeGreaterThan(40);
      expect(c.metaDescription.length).toBeGreaterThan(60);
      expect(c.sections.length).toBeGreaterThanOrEqual(4);
      const body = c.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.list ?? [])]).join("");
      expect(body.length).toBeGreaterThan(800);
      for (const s of c.sections) {
        expect(s.heading.length).toBeGreaterThan(5);
        expect(s.paragraphs.length).toBeGreaterThanOrEqual(2);
      }
      expect(c.faqs.length).toBeGreaterThanOrEqual(4);
      expect(new Set(c.faqs.map((f) => f.q)).size).toBe(c.faqs.length);
      for (const f of c.faqs) expect(f.a.length).toBeGreaterThan(30);
    }
    expect(COLUMNS_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("links are internal and related slugs resolve", () => {
    for (const c of COLUMNS) {
      expect(c.links.length).toBeGreaterThanOrEqual(2);
      for (const l of c.links) expect(l.href.startsWith("/")).toBe(true);
      expect(c.relatedSlugs).not.toContain(c.slug);
      for (const slug of c.relatedSlugs) expect(getColumn(slug)).toBeDefined();
      expect(getColumn(c.slug)).toBe(c);
    }
    expect(getColumn("no-such-column")).toBeUndefined();
  });
});
