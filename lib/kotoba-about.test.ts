import { describe, expect, it } from "vitest";
import { FORTUNES } from "./fortunes";
import { kotobaAbout } from "./kotoba-about";
import { kotobaLine } from "./kotoba";

describe("kotobaAbout (この言葉について enrichment)", () => {
  it("every fortune gets a unique, meaningfully longer about text from its own fields", () => {
    const texts = FORTUNES.map((f) => kotobaAbout(f).paragraphs.join(""));
    expect(new Set(texts).size).toBe(FORTUNES.length);
    const lengths = texts.map((t) => t.length).sort((a, b) => a - b);
    // Median added text per page (was ~94 chars of 言葉+解説+次の一歩)
    expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThan(140);
    expect(lengths[0]).toBeGreaterThan(100);
  });

  it("uses only the fortune's own real fields, no invented claims", () => {
    for (const f of FORTUNES) {
      const text = kotobaAbout(f).paragraphs.join("");
      expect(text).toContain(kotobaLine(f));
      expect(text).toContain(f.action_tip);
      expect(text).toContain(f.lucky_color);
      expect(text).toContain(f.lucky_time);
      expect(text).not.toMatch(/レビュー|口コミ|★|評価|人気No/);
    }
  });

  it("status notes appear exactly when kaisetsu_by_status exists", () => {
    for (const f of FORTUNES) {
      const notes = kotobaAbout(f).statusNotes;
      const expected = Object.values(f.kaisetsu_by_status ?? {}).filter(Boolean).length;
      expect(notes).toHaveLength(expected);
      for (const note of notes) expect(note.label.length).toBeGreaterThan(0);
    }
    expect(FORTUNES.some((f) => kotobaAbout(f).statusNotes.length > 0)).toBe(true);
  });
});
