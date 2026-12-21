import { describe, expect, it } from "vitest";
import data from "@/data/season-fortunes.json";
import { currentSeason, nextSeason, pickSeasonMessage, seasonDescription, seasonHeadline, seasonTitle, SEASON_KIKKYO_COUNTS, SEASON_MESSAGE_COUNT, SEASON_NEUTRAL_DESCRIPTION, SEASON_NEUTRAL_TITLE, SEASON_ORDER, type SeasonMessage } from "./season";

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
    expect(currentSeason(jst("2027-03-19"))).toBeNull();
    expect(currentSeason(jst("2027-03-20"))).toBe("sakura");
    expect(currentSeason(jst("2027-04-10"))).toBe("sakura");
    expect(currentSeason(jst("2027-04-11"))).toBeNull();
    expect(currentSeason(jst("2027-06-30"))).toBeNull();
    expect(currentSeason(jst("2027-07-01"))).toBe("tanabata");
    expect(currentSeason(jst("2027-07-07"))).toBe("tanabata");
    expect(currentSeason(jst("2027-07-08"))).toBeNull();
    expect(currentSeason(jst("2027-10-24"))).toBeNull();
    expect(currentSeason(jst("2027-10-25"))).toBe("halloween");
    expect(currentSeason(jst("2027-10-31"))).toBe("halloween");
    expect(currentSeason(jst("2027-11-01"))).toBeNull();
  });

  it("coming soon: the next season and days left", () => {
    expect(nextSeason(jst("2026-12-11"))).toEqual({ id: "christmas", date: "2026-12-20", daysLeft: 9 });
    expect(nextSeason(jst("2026-12-26"))).toEqual({ id: "valentine", date: "2027-02-01", daysLeft: 37 });
    expect(nextSeason(jst("2027-03-01"))).toEqual({ id: "sakura", date: "2027-03-20", daysLeft: 19 });
    expect(nextSeason(jst("2027-04-11")).id).toBe("tanabata");
    expect(nextSeason(jst("2027-07-08")).id).toBe("halloween");
    expect(nextSeason(jst("2027-11-01")).id).toBe("christmas");
  });

  it("header follows the active season, else the next; static wording is neutral", () => {
    expect(seasonHeadline(jst("2026-12-21"))).toEqual({ id: "christmas", active: true });
    expect(seasonHeadline(jst("2026-12-26"))).toEqual({ id: "valentine", active: false });
    expect(seasonHeadline(jst("2027-03-25"))).toEqual({ id: "sakura", active: true });
    expect(seasonHeadline(jst("2027-05-01"))).toEqual({ id: "tanabata", active: false });
    expect(seasonTitle("christmas")).toBe("クリスマス占い｜季節の恋みくじ｜恋ことみくじ");
    expect(seasonDescription("christmas", true)).toContain("12月20日〜12月25日だけ引ける");
    expect(seasonDescription("valentine", false)).toContain("次はバレンタイン恋みくじ");
    // The prerendered title/description name no single season as current
    expect(SEASON_NEUTRAL_TITLE).toContain("季節の恋みくじ");
    expect(SEASON_NEUTRAL_DESCRIPTION).toContain("5つの期間だけ引ける");
  });

  it("10 original messages per season, unique ids, every message tagged", () => {
    for (const s of ["sakura", "tanabata", "halloween", "christmas", "valentine"]) expect(MESSAGES.filter((m) => m.season === s)).toHaveLength(10);
    expect(new Set(MESSAGES.map((m) => m.id)).size).toBe(MESSAGES.length);
    for (const m of MESSAGES) {
      expect(m.text.length).toBeGreaterThanOrEqual(2);
      expect(m.next.length).toBeGreaterThan(5);
      expect(m.kikkyo).not.toBe("daikyo");
    }
    // The /season body tables render these constants, so they must match the data
    expect(SEASON_ORDER).toHaveLength(5);
    expect(MESSAGES).toHaveLength(SEASON_ORDER.length * SEASON_MESSAGE_COUNT);
    for (const s of SEASON_ORDER) {
      const inSeason = MESSAGES.filter((m) => m.season === s);
      expect(inSeason).toHaveLength(SEASON_MESSAGE_COUNT);
      for (const [level, count] of SEASON_KIKKYO_COUNTS) expect(inSeason.filter((m) => m.kikkyo === level)).toHaveLength(count);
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
    const names = {
      sakura: "さくら恋みくじをひく",
      tanabata: "七夕恋みくじをひく",
      halloween: "ハロウィン恋みくじをひく",
      christmas: "クリスマス恋みくじをひく",
      valentine: "バレンタイン恋みくじをひく",
    } as const;
    for (const season of ["sakura", "tanabata", "halloween", "christmas", "valentine"] as const) {
      const html = renderToStaticMarkup(createElement(SeasonApp, { season, messages: MESSAGES.filter((m) => m.season === season) }));
      expect(html).toContain(`season-card season-${season}`);
      expect(html).toContain(names[season]);
    }
  });
});
