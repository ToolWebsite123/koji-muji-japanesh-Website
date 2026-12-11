import { describe, expect, it } from "vitest";
import data from "@/data/season-fortunes.json";
import { currentSeason, nextSeason, pickSeasonMessage, type SeasonMessage } from "./season";

const jst = (s: string) => Date.parse(`${s}T12:00:00+09:00`);
const MESSAGES = data as SeasonMessage[];

describe("季節の恋みくじ", () => {
  it("season windows in JST", () => {
    expect(currentSeason(jst("2026-12-19"))).toBeNull();
    expect(currentSeason(jst("2026-12-20"))).toBe("christmas");
    expect(currentSeason(jst("2026-12-25"))).toBe("christmas");
    expect(currentSeason(jst("2026-12-26"))).toBeNull();
    expect(currentSeason(jst("2027-02-01"))).toBe("valentine");
    expect(currentSeason(jst("2027-02-14"))).toBe("valentine");
    expect(currentSeason(jst("2027-02-15"))).toBeNull();
  });

  it("coming soon: the next season and days left", () => {
    expect(nextSeason(jst("2026-12-11"))).toEqual({ id: "christmas", date: "2026-12-20", daysLeft: 9 });
    expect(nextSeason(jst("2026-12-26"))).toEqual({ id: "valentine", date: "2027-02-01", daysLeft: 37 });
    expect(nextSeason(jst("2027-03-01")).id).toBe("christmas");
  });

  it("10 original messages per season, unique ids, every message tagged", () => {
    for (const s of ["christmas", "valentine"]) expect(MESSAGES.filter((m) => m.season === s)).toHaveLength(10);
    expect(new Set(MESSAGES.map((m) => m.id)).size).toBe(MESSAGES.length);
    for (const m of MESSAGES) {
      expect(m.text.length).toBeGreaterThanOrEqual(2);
      expect(m.next.length).toBeGreaterThan(5);
      expect(m.kikkyo).not.toBe("daikyo");
    }
  });

  it("same device + day → same message; another day can differ", () => {
    const xmas = MESSAGES.filter((m) => m.season === "christmas");
    expect(pickSeasonMessage(xmas, 42, "2026-12-20")).toBe(pickSeasonMessage(xmas, 42, "2026-12-20"));
    const days = new Set(["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24"].map((d) => pickSeasonMessage(xmas, 42, d).id));
    expect(days.size).toBeGreaterThan(1);
  });
});

describe("in-season page design", () => {
  it("renders the special card and draw button for each season", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { createElement } = await import("react");
    const { default: SeasonApp } = await import("../app/season/SeasonApp");
    for (const season of ["christmas", "valentine"] as const) {
      const html = renderToStaticMarkup(createElement(SeasonApp, { season, messages: MESSAGES.filter((m) => m.season === season) }));
      expect(html).toContain(`season-card season-${season}`);
      expect(html).toContain(season === "christmas" ? "クリスマス恋みくじをひく" : "バレンタイン恋みくじをひく");
    }
  });
});
