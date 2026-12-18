import { describe, expect, it } from "vitest";
import {
  AISHO,
  AISHO_RANK_LABEL,
  aishoAxes,
  aishoFor,
  birthdayError,
  formatBirthdayJa,
  pairKey,
  seasonOf,
  seasonPairText,
  type Season,
} from "./aisho";

describe("ふたり相性みくじ", () => {
  it("every result has all fields, ids and texts are unique", () => {
    const ids = new Set<string>();
    const titles = new Set<string>();
    for (const r of AISHO) {
      expect(r.lines).toHaveLength(3);
      expect(r.kaisetsu.length).toBeGreaterThanOrEqual(2);
      expect(r.next.length).toBeGreaterThan(5);
      expect(AISHO_RANK_LABEL[r.rank]).toBeTruthy();
      ids.add(r.id);
      titles.add(r.title);
    }
    expect(ids.size).toBe(AISHO.length);
    expect(titles.size).toBe(AISHO.length);
    for (const rank of Object.keys(AISHO_RANK_LABEL)) expect(AISHO.some((r) => r.rank === rank)).toBe(true);
  });

  it("same pair, same day -> same result, in any order and any writing", () => {
    const a = aishoFor("さくら", "ハルト", "2026-12-08");
    expect(aishoFor("ハルト", "さくら", "2026-12-08")).toBe(a);
    expect(aishoFor(" サクラ ", "はると", "2026-12-08")).toBe(a);
    expect(pairKey("ＡＢＣ", "x")).toBe(pairKey("X", "abc"));
  });

  it("results change across days and pairs, and every rank appears", () => {
    const seen = new Set<string>();
    const ranks = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      for (const b of ["ゆい", "そら", "りく", "みお", "かい"]) {
        const r = aishoFor("あおい", b, `2026-02-${String(d).padStart(2, "0")}`);
        seen.add(r.id);
        ranks.add(r.rank);
      }
    }
    expect(seen.size).toBeGreaterThan(10);
    expect(ranks.size).toBe(5);
  });

  it("without birthdays the result is exactly the original nickname-only result", () => {
    // Pinned from the pre-birthday logic: these must never change
    expect(aishoFor("さくら", "はると", "2026-12-08").id).toBe("a04");
    expect(aishoFor("みずき", "そうた", "2026-12-18").id).toBe("a09");
    expect(aishoFor("あおい", "ゆい", "2026-02-01").id).toBe("a08");
    const plain = aishoFor("さくら", "はると", "2026-12-08");
    expect(aishoFor("さくら", "はると", "2026-12-08", {})).toBe(plain);
    expect(aishoFor("さくら", "はると", "2026-12-08", { me: "", partner: "" })).toBe(plain);
    expect(aishoAxes("さくら", "はると", "2026-12-08")).toBeNull();
    expect(aishoAxes("さくら", "はると", "2026-12-08", { me: "", partner: "" })).toBeNull();
  });

  it("birthdays are deterministic and stay attached to their person", () => {
    const bd = { me: "2008-04-03", partner: "2007-11-20" };
    const r = aishoFor("さくら", "はると", "2026-12-18", bd);
    expect(aishoFor("さくら", "はると", "2026-12-18", bd)).toBe(r);
    // Swapping the two people (names + birthdays together) changes nothing
    const swapped = { me: bd.partner, partner: bd.me };
    expect(aishoFor("はると", "さくら", "2026-12-18", swapped)).toBe(r);
    expect(aishoAxes("はると", "さくら", "2026-12-18", swapped)).toEqual(aishoAxes("さくら", "はると", "2026-12-18", bd));
    // One birthday is enough, and it is also order-free
    expect(aishoFor("はると", "さくら", "2026-12-18", { partner: bd.me })).toBe(
      aishoFor("さくら", "はると", "2026-12-18", { me: bd.me }),
    );
  });

  it("different birthdays change the result and the axes", () => {
    const ids = new Set<string>();
    const axisSets = new Set<string>();
    for (let i = 0; i < 24; i++) {
      const bd = { me: `200${i % 10}-${String((i % 12) + 1).padStart(2, "0")}-15`, partner: "2007-11-20" };
      ids.add(aishoFor("さくら", "はると", "2026-12-18", bd).id);
      axisSets.add((aishoAxes("さくら", "はると", "2026-12-18", bd) ?? []).map((x) => x.level).join(","));
    }
    expect(ids.size).toBeGreaterThan(4);
    expect(axisSets.size).toBeGreaterThan(4);
    // And birthdays move at least some pairs away from the nickname-only result
    const plain = aishoFor("さくら", "はると", "2026-12-18").id;
    const moved = [...ids].some((id) => id !== plain);
    expect(moved).toBe(true);
  });

  it("axes: three gentle axes, levels 1-3, all texts present", () => {
    const axes = aishoAxes("さくら", "はると", "2026-12-18", { me: "2008-04-03", partner: "2007-11-20" });
    expect(axes).toHaveLength(3);
    for (const axis of axes ?? []) {
      expect(axis.label.length).toBeGreaterThan(2);
      expect([1, 2, 3]).toContain(axis.level);
      expect(axis.levelLabel.length).toBeGreaterThan(1);
      expect(axis.text.length).toBeGreaterThan(10);
      expect(axis.text).not.toMatch(/必ず|絶対|保証/);
    }
  });

  it("birthday validation: optional, future, too old, impossible dates", () => {
    const today = "2026-12-18";
    expect(birthdayError("", today)).toBeNull();
    expect(birthdayError("2008-04-03", today)).toBeNull();
    expect(birthdayError(today, today)).toBeNull();
    expect(birthdayError("2026-12-19", today)).toBe("future");
    expect(birthdayError("2999-01-01", today)).toBe("future");
    expect(birthdayError("1906-12-18", today)).toBeNull(); // exactly 120 years
    expect(birthdayError("1906-12-17", today)).toBe("too_old");
    expect(birthdayError("1800-01-01", today)).toBe("too_old");
    expect(birthdayError("2023-02-29", today)).toBe("invalid"); // not a leap year
    expect(birthdayError("2024-02-29", today)).toBeNull();
    expect(birthdayError("2008-13-01", today)).toBe("invalid");
    expect(birthdayError("2008-04-31", today)).toBe("invalid");
    expect(birthdayError("2008/04/03", today)).toBe("invalid");
    expect(birthdayError("2008-4-3", today)).toBe("invalid");
    expect(birthdayError("abcd-ef-gh", today)).toBe("invalid");
  });

  it("seasons and season-pair lines cover every combination, order-free", () => {
    expect(seasonOf("2008-03-01")).toBe("spring");
    expect(seasonOf("2008-05-31")).toBe("spring");
    expect(seasonOf("2008-06-01")).toBe("summer");
    expect(seasonOf("2008-09-01")).toBe("autumn");
    expect(seasonOf("2008-12-01")).toBe("winter");
    expect(seasonOf("2008-02-29")).toBe("winter");
    const seasons: Season[] = ["spring", "summer", "autumn", "winter"];
    const lines = new Set<string>();
    for (const a of seasons) {
      for (const b of seasons) {
        const text = seasonPairText(a, b);
        expect(text.length).toBeGreaterThan(10);
        expect(text).toBe(seasonPairText(b, a));
        expect(text).not.toMatch(/必ず|絶対|保証/);
        lines.add(text);
      }
    }
    expect(lines.size).toBe(10);
    expect(formatBirthdayJa("2008-04-03")).toBe("4月3日");
    expect(formatBirthdayJa("2007-11-20")).toBe("11月20日");
  });
});
