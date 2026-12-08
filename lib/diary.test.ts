import { describe, expect, it } from "vitest";
import {
  cleanNote,
  monthCells,
  monthEntries,
  moodCounts,
  NOTE_MAX,
  parseDiary,
  removeEntry,
  setEntry,
  shiftMonth,
} from "./diary";

describe("diary", () => {
  it("keeps notes to one short line", () => {
    expect(cleanNote("  今日は話せた\n！ ")).toBe("今日は話せた ！");
    expect(Array.from(cleanNote("あ".repeat(100)))).toHaveLength(NOTE_MAX);
  });

  it("saves, replaces and removes the entry of a day", () => {
    let d = setEntry({}, "2026-12-08", { mood: "good", note: "話せた", slug: "abcdefghjk" }, 1);
    d = setEntry(d, "2026-12-08", { mood: "down", note: "既読のまま", slug: "abcdefghjk" }, 2);
    expect(d["2026-12-08"]).toEqual({ mood: "down", note: "既読のまま", slug: "abcdefghjk", at: 2 });
    expect(removeEntry(d, "2026-12-08")).toEqual({});
  });

  it("drops broken stored entries", () => {
    const d = parseDiary({
      "2026-12-01": { mood: "good", note: "ok", slug: "x", at: 1 },
      "2026-12-02": { mood: "angry", note: "x", slug: "x", at: 1 },
      nope: { mood: "good", note: "x", slug: "x", at: 1 },
    });
    expect(Object.keys(d)).toEqual(["2026-12-01"]);
  });

  it("groups a month and counts moods", () => {
    let d = setEntry({}, "2026-12-03", { mood: "good", note: "", slug: "a" });
    d = setEntry(d, "2026-12-01", { mood: "down", note: "", slug: "b" });
    d = setEntry(d, "2026-11-30", { mood: "good", note: "", slug: "c" });
    const dec = monthEntries(d, "2026-12");
    expect(dec.map(([day]) => day)).toEqual(["2026-12-01", "2026-12-03"]);
    expect(moodCounts(dec)).toEqual({ good: 1, calm: 0, down: 1 });
  });

  it("moves between months and builds the calendar", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    const cells = monthCells("2026-12"); // 2026-12-01 is a Tuesday
    expect(cells.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(cells.filter(Boolean)).toHaveLength(31);
  });
});
