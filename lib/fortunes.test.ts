import { describe, expect, it } from "vitest";
import { FORTUNES, getStatusGroup } from "./fortunes";
import { LOVE_STATUSES } from "./profile";

const STATUS_IDS = LOVE_STATUSES.map((s) => s.id).filter((id) => id !== "secret");

describe("fortune data (Step 8)", () => {
  it("has at least 300 fortunes", () => {
    expect(FORTUNES.length).toBeGreaterThanOrEqual(300);
  });

  it("every fortune has every field", () => {
    for (const f of FORTUNES) {
      const where = f.id;
      expect(f.id, where).toMatch(/^f\d{3,}$/);
      expect(["daidaikichi", "daikichi", "daikyo"], where).toContain(f.kikkyo);
      expect(f.text.length, where).toBe(3);
      for (const line of f.text) expect(line.trim().length, where).toBeGreaterThan(0);
      expect(f.kaisetsu?.length ?? 0, `${where} 解説`).toBeGreaterThanOrEqual(2);
      for (const line of f.kaisetsu ?? []) expect(line.trim().length, where).toBeGreaterThan(5);
      expect(f.next_step?.trim().length ?? 0, `${where} 次の一歩`).toBeGreaterThan(5);
      expect(f.action_tip.trim().length, where).toBeGreaterThan(3);
      expect(f.lucky_color.trim().length, where).toBeGreaterThan(0);
      expect(f.lucky_time, where).toMatch(/^\d{1,2}時台$/);
      expect(f.author, where).toBeTruthy();
      for (const s of f.tags.status ?? []) expect(STATUS_IDS, where).toContain(s);
    }
  });

  it("no duplicates: ids, fortune words, 解説, 次の一歩", () => {
    for (const key of ["id", "text", "kaisetsu", "next_step"] as const) {
      const seen = new Map<string, string>();
      for (const f of FORTUNES) {
        const v = JSON.stringify(f[key]);
        expect(seen.get(v), `${key} of ${f.id} repeats ${seen.get(v)}`).toBeUndefined();
        seen.set(v, f.id);
      }
    }
  });

  it("balanced: every love status has enough 大吉 and 大凶; enough for everyone incl. 大大吉", () => {
    for (const status of STATUS_IDS) {
      const mine = FORTUNES.filter((f) => f.tags.status?.includes(status));
      expect(mine.filter((f) => f.kikkyo === "daikichi").length, `${status} 大吉`).toBeGreaterThanOrEqual(7);
      expect(mine.filter((f) => f.kikkyo === "daikyo").length, `${status} 大凶`).toBeGreaterThanOrEqual(6);
    }
    const general = FORTUNES.filter((f) => !f.tags.status);
    expect(general.filter((f) => f.kikkyo === "daikichi").length).toBeGreaterThanOrEqual(15);
    expect(general.filter((f) => f.kikkyo === "daikyo").length).toBeGreaterThanOrEqual(15);
    expect(general.filter((f) => f.kikkyo === "daidaikichi").length).toBeGreaterThanOrEqual(10);
    // Every status group is covered
    const groups = new Set(FORTUNES.flatMap((f) => (f.tags.status ?? []).map(getStatusGroup)));
    expect([...groups].filter(Boolean).length).toBe(4);
  });
});
