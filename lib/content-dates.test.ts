import { describe, expect, it } from "vitest";
import { CONTENT_UPDATED, formatContentDate } from "./content-dates";

describe("content dates (最終更新日 / dateModified)", () => {
  it("has a real ISO date for every content page", () => {
    for (const [page, iso] of Object.entries(CONTENT_UPDATED)) {
      expect(iso, page).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(iso)), page).toBe(false);
    }
    expect(Object.keys(CONTENT_UPDATED)).toHaveLength(30);
    // Audit H1: seiza + the 4 aisho methods, written 2027-01-01
    for (const page of ["seiza", "aisho-gogyo", "aisho-seimei", "aisho-kyusei", "aisho-suuhi"] as const) {
      expect(CONTENT_UPDATED[page], page).toBe("2027-01-01");
    }
  });

  it("formats for display", () => {
    expect(formatContentDate("2026-12-21")).toBe("2026年12月21日");
    expect(formatContentDate("2027-01-05")).toBe("2027年1月5日");
  });
});
