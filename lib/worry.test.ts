import { describe, expect, it } from "vitest";
import { LOVE_STATUSES } from "./profile";
import { getWorryTheme, WORRY_THEMES } from "./worry";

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
});
