import { describe, expect, it } from "vitest";
import {
  formatBackupCode,
  type HistoryEntry,
  HISTORY_MAX,
  isHistoryEntry,
  mergeHistory,
  normalizeBackupCode,
} from "./history";

const entry = (slug: string, day: string): HistoryEntry => ({
  slug,
  day,
  kikkyo: "daikichi",
  lines: ["a", "b", "c"],
  taian: false,
});

describe("history (F7)", () => {
  it("keeps newest first, no duplicates", () => {
    const a = entry("aaaaaaaaaa", "2026-12-05");
    const b = entry("bbbbbbbbbb", "2026-12-07");
    const merged = mergeHistory([a], [b, a]);
    expect(merged.map((e) => e.slug)).toEqual(["bbbbbbbbbb", "aaaaaaaaaa"]);
  });

  it("keeps at most 100 entries", () => {
    const many = Array.from({ length: 120 }, (_, i) =>
      entry(`a${String(i).padStart(9, "0")}`, `2026-${String((i % 12) + 1).padStart(2, "0")}-01`),
    );
    expect(mergeHistory([], many)).toHaveLength(HISTORY_MAX);
  });

  it("rejects broken entries", () => {
    expect(isHistoryEntry(entry("aaaaaaaaaa", "2026-12-05"))).toBe(true);
    expect(isHistoryEntry({ ...entry("aaaaaaaaaa", "2026-12-05"), kikkyo: "unknown" })).toBe(false);
    expect(isHistoryEntry({ ...entry("short", "2026-12-05") })).toBe(false);
    expect(isHistoryEntry(null)).toBe(false);
  });

  it("reads backup codes typed in many ways", () => {
    expect(normalizeBackupCode("k7m2-p9qx")).toBe("K7M2P9QX");
    expect(normalizeBackupCode(" Ｋ７Ｍ２ーＰ９ＱＸ ")).toBe("K7M2P9QX"); // full-width input
    expect(normalizeBackupCode("K7M2P9Q")).toBeNull(); // too short
    expect(normalizeBackupCode("K7M2P9Q0")).toBeNull(); // 0 is never used
    expect(formatBackupCode("K7M2P9QX")).toBe("K7M2-P9QX");
  });
});
