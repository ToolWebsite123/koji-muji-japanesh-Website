import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Item 7 / privacy policy (/privacy 1.(1)): 性別・気になる人の性別・年代・
// 相手との関係 are sent to /api/draw only so the server can choose a fortune
// (lib/draw.ts matchesProfile) and must never be stored on the server.
// These source checks pin that: no D1 column, no INSERT bind, no analytics.
const NOT_STORED = ["gender", "targetGender", "target_gender", "lifeStage", "life_stage", "relation"];

describe("draw profile privacy (gender / life stage / relation are not stored)", () => {
  it("the draws INSERT binds only nickname, honorific, status and blur from the profile", () => {
    const src = readFileSync("app/api/draw/route.ts", "utf8");
    const insert = src.match(/INSERT INTO draws \(([^)]*)\)/);
    expect(insert).not.toBeNull();
    const columns = insert![1].split(",").map((c) => c.trim());
    expect(columns).toEqual([
      "slug",
      "fortune_id",
      "kikkyo",
      "draw_date",
      "nickname",
      "honorific",
      "status",
      "blur",
      "is_taian",
      "user_key",
      "created_at",
    ]);
    for (const field of NOT_STORED) {
      expect(src, field).not.toContain(`profile.${field},`);
    }
  });

  it("no D1 schema (lib/db.ts or any migration) has a column for them", () => {
    const sources = [
      readFileSync("lib/db.ts", "utf8"),
      ...readdirSync("migrations")
        .filter((f) => f.endsWith(".sql"))
        .map((f) => readFileSync(`migrations/${f}`, "utf8")),
    ];
    for (const src of sources) {
      for (const field of NOT_STORED) {
        expect(src.toLowerCase(), field).not.toContain(field.toLowerCase());
      }
    }
  });

  it("analytics never receives them (form_submit carries status only)", () => {
    const analytics = readFileSync("lib/analytics.ts", "utf8");
    expect(analytics).toContain("form_submit: { status: string }");
    const form = readFileSync("app/draw/DrawForm.tsx", "utf8");
    expect(form).toContain('trackEvent("form_submit", { status: clean.status })');
  });
});
