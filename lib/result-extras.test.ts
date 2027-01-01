import { describe, expect, it } from "vitest";
import {
  RESULT_EXTRA_KEYS,
  RESULT_EXTRA_LABEL,
  RESULT_EXTRA_POOLS,
  RESULT_POEMS,
  getResultExtras,
  normalizeResultDate,
} from "./result-extras";

describe("getResultExtras", () => {
  it("returns the five extra items in order plus a poem", () => {
    const extras = getResultExtras("fortune-001", "2027-01-01");
    expect(extras.fortuneId).toBe("fortune-001");
    expect(extras.date).toBe("2027-01-01");
    expect(extras.items.map((i) => i.key)).toEqual([...RESULT_EXTRA_KEYS]);
    expect(extras.items.map((i) => i.label)).toEqual(["縁地", "禁忌", "開運物", "開運人", "開運食"]);
    for (const item of extras.items) {
      expect(item.value.length).toBeGreaterThan(0);
      expect(item.note.length).toBeGreaterThan(0);
      expect(RESULT_EXTRA_POOLS[item.key].some((e) => e.value === item.value && e.note === item.note)).toBe(true);
    }
    expect(extras.poem.lines).toHaveLength(3);
    expect(RESULT_POEMS).toContainEqual(extras.poem);
  });

  it("is deterministic for the same fortune id and date", () => {
    expect(getResultExtras("fortune-042", "2027-02-14")).toEqual(getResultExtras("fortune-042", "2027-02-14"));
    // A Date at UTC midnight is the same day as its YYYY-MM-DD string.
    expect(getResultExtras("fortune-042", new Date("2027-02-14T00:00:00Z"))).toEqual(
      getResultExtras("fortune-042", "2027-02-14"),
    );
  });

  it("varies with the date and with the fortune id", () => {
    const base = getResultExtras("fortune-001", "2027-01-01");
    const otherDays = Array.from({ length: 30 }, (_, i) =>
      getResultExtras("fortune-001", `2027-01-${String(i + 1).padStart(2, "0")}`),
    );
    const otherIds = Array.from({ length: 30 }, (_, i) => getResultExtras(`fortune-${i + 2}`, "2027-01-01"));
    // Not every single pick must change, but the set as a whole must move.
    expect(otherDays.some((e) => JSON.stringify(e.items) !== JSON.stringify(base.items))).toBe(true);
    expect(otherIds.some((e) => JSON.stringify(e.items) !== JSON.stringify(base.items))).toBe(true);
    expect(new Set(otherDays.map((e) => e.poem.title)).size).toBeGreaterThan(3);
  });

  it("reaches every pool entry over many seeds", () => {
    const seen: Record<string, Set<string>> = {};
    const poems = new Set<string>();
    for (let i = 0; i < 600; i++) {
      const extras = getResultExtras(`fortune-${i}`, "2027-03-03");
      for (const item of extras.items) (seen[item.key] ??= new Set()).add(item.value);
      poems.add(extras.poem.title);
    }
    for (const key of RESULT_EXTRA_KEYS) {
      expect(seen[key].size, key).toBe(RESULT_EXTRA_POOLS[key].length);
    }
    expect(poems.size).toBe(RESULT_POEMS.length);
  });

  it("rejects an empty fortune id and malformed dates", () => {
    expect(() => getResultExtras("  ", "2027-01-01")).toThrow(TypeError);
    expect(() => getResultExtras("fortune-001", "2027/01/01")).toThrow(TypeError);
    expect(() => getResultExtras("fortune-001", "2027-02-30")).toThrow(TypeError);
    expect(() => normalizeResultDate(new Date("not a date"))).toThrow(TypeError);
  });
});

describe("result extra pools", () => {
  it("has unique, non-empty entries in every pool", () => {
    for (const key of RESULT_EXTRA_KEYS) {
      const pool = RESULT_EXTRA_POOLS[key];
      expect(pool.length, key).toBeGreaterThanOrEqual(10);
      expect(new Set(pool.map((e) => e.value)).size, key).toBe(pool.length);
      for (const entry of pool) {
        expect(entry.value.trim()).toBe(entry.value);
        expect(entry.note.trim().length).toBeGreaterThan(0);
      }
      expect(RESULT_EXTRA_LABEL[key].length).toBeGreaterThan(0);
    }
  });

  it("keeps poems original-length, three lines, unique titles", () => {
    expect(RESULT_POEMS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(RESULT_POEMS.map((p) => p.title)).size).toBe(RESULT_POEMS.length);
    for (const poem of RESULT_POEMS) {
      expect(poem.lines).toHaveLength(3);
      for (const line of poem.lines) expect(line.length).toBeGreaterThan(0);
    }
  });

  it("stays teen-safe: no alcohol, no meeting strangers, no spending pressure", () => {
    const all = [
      ...RESULT_EXTRA_KEYS.flatMap((key) => RESULT_EXTRA_POOLS[key].flatMap((e) => [e.value, e.note])),
      ...RESULT_POEMS.flatMap((p) => [p.title, ...p.lines]),
    ].join("\n");
    for (const banned of ["お酒", "ビール", "ワイン", "知らない人と会", "買って", "購入", "課金", "秘密にして"]) {
      expect(all).not.toContain(banned);
    }
  });
});
