import { describe, expect, it } from "vitest";
import { UGC_DEVICE_KEEP_DAYS, UGC_REJECTED_KEEP_DAYS, ugcCleanupSql } from "./ugc";

describe("ugcCleanupSql (privacy policy retention)", () => {
  const now = Date.UTC(2026, 11, 8);
  const day = 86_400_000;
  const list = ugcCleanupSql(now);

  it("deletes rejected and care posts after 30 days, never approved ones", () => {
    const deletes = list.filter((s) => s.sql.startsWith("DELETE FROM voices WHERE") || s.sql.startsWith("DELETE FROM posts WHERE"));
    expect(deletes).toHaveLength(2);
    for (const d of deletes) {
      expect(d.sql).toMatch(/moderation = 'rejected'/);
      expect(d.sql).not.toMatch(/approved/);
      expect(d.binds).toEqual([now - UGC_REJECTED_KEEP_DAYS * day]);
    }
  });

  it("unlinks the device id after 90 days and removes likes/reports of deleted items", () => {
    const unlink = list.filter((s) => s.sql.startsWith("UPDATE") && s.sql.includes("device_key"));
    expect(unlink.map((s) => s.binds[0])).toEqual([
      now - UGC_DEVICE_KEEP_DAYS * day,
      now - UGC_DEVICE_KEEP_DAYS * day,
      now - UGC_DEVICE_KEEP_DAYS * day,
    ]);
    expect(list.filter((s) => /NOT IN/.test(s.sql))).toHaveLength(5);
    // user_fortunes: rejected/care 30d, stale pending 90d, ip_hash cleared 30d
    const uf = list.filter((s) => s.sql.includes("user_fortunes") && !/NOT IN/.test(s.sql));
    expect(uf.map((s) => s.binds[0])).toEqual([
      now - UGC_REJECTED_KEEP_DAYS * day,
      now - UGC_DEVICE_KEEP_DAYS * day,
      now - UGC_DEVICE_KEEP_DAYS * day,
      now - UGC_REJECTED_KEEP_DAYS * day,
    ]);
  });
});
