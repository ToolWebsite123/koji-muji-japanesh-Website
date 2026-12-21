import { describe, expect, it } from "vitest";
import { LOVE_STATUSES } from "./profile";
import { INDEXED_PAGES, WORRY_INDEXABLE } from "./seo-pages";
import { getWorryTheme, WORRY_THEMES, worryTextLength } from "./worry";

describe("worry themes", () => {
  it("slugs are unique and every statusId is a real draw status", () => {
    expect(new Set(WORRY_THEMES.map((t) => t.slug)).size).toBe(WORRY_THEMES.length);
    const ids = new Set<string>(LOVE_STATUSES.map((s) => s.id));
    for (const t of WORRY_THEMES) expect(ids.has(t.statusId)).toBe(true);
  });

  it("every theme has original guidance and internal links only", () => {
    for (const t of WORRY_THEMES) {
      expect(t.lead.length).toBeGreaterThan(20);
      expect(t.feelings.length).toBe(3);
      expect(t.steps.length).toBe(3);
      expect(t.note.length).toBeGreaterThan(10);
      for (const l of t.links) expect(l.href.startsWith("/")).toBe(true);
    }
    expect(getWorryTheme("kataomoi")?.statusId).toBe("kataomoi");
    expect(getWorryTheme("nope")).toBeNull();
  });

  it("guide metadata is unique and never targets the main tool keywords", () => {
    expect(new Set(WORRY_THEMES.map((t) => t.metaTitle)).size).toBe(WORRY_THEMES.length);
    expect(new Set(WORRY_THEMES.map((t) => t.metaDescription)).size).toBe(WORRY_THEMES.length);
    for (const t of WORRY_THEMES) {
      // 片思い占い belongs to /kataomoi, 復縁占い to /fukuen (one keyword, one page)
      expect(t.metaTitle).not.toContain("片思い占い");
      expect(t.metaTitle).not.toContain("復縁占い");
      expect(t.metaDescription).not.toContain("片思い占い");
      expect(t.metaDescription).not.toContain("復縁占い");
    }
    expect(getWorryTheme("kataomoi")?.mainPage?.href).toBe("/kataomoi");
    expect(getWorryTheme("fukuen")?.mainPage?.href).toBe("/fukuen");
  });

  it("every theme page carries >= 1200 Japanese chars and 4 FAQs, no main-keyword targeting in the new text", () => {
    for (const t of WORRY_THEMES) {
      expect(worryTextLength(t), t.slug).toBeGreaterThanOrEqual(1200);
      expect(t.faqs, t.slug).toHaveLength(4);
      expect(t.feelingsText.length, t.slug).toBeGreaterThanOrEqual(2);
      expect(t.advice.length, t.slug).toBeGreaterThanOrEqual(2);
      const fresh = [...t.feelingsText, ...t.advice, ...t.faqs.flatMap((f) => [f.q, f.a])].join("");
      expect(fresh, t.slug).not.toContain("片思い占い");
      expect(fresh, t.slug).not.toContain("復縁占い");
      for (const f of t.faqs) {
        expect(f.q.length).toBeGreaterThan(5);
        expect(f.a.length).toBeGreaterThan(40);
      }
    }
  });

  it("worry guides are in the sitemap list only while WORRY_INDEXABLE", () => {
    const paths = new Set(INDEXED_PAGES.map((p) => p.path));
    expect(paths.has("/worry")).toBe(WORRY_INDEXABLE);
    for (const t of WORRY_THEMES) expect(paths.has(`/worry/${t.slug}`)).toBe(WORRY_INDEXABLE);
  });
});
