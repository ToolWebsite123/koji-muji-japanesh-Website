import { describe, expect, it } from "vitest";
import { NEWS } from "./news";

describe("NEWS", () => {
  it("newest first, real dates, internal links only", () => {
    const dates = NEWS.map((n) => n.date);
    expect(dates).toEqual([...dates].sort().reverse());
    for (const n of NEWS) {
      expect(n.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(n.title.length).toBeGreaterThan(5);
      expect(n.body.length).toBeGreaterThan(20);
      if (n.href) expect(n.href.startsWith("/")).toBe(true);
    }
  });
});
