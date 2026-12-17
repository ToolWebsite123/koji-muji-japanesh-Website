import { expect, test } from "@playwright/test";

const PROFILE = {
  nickname: "",
  honorific: "secret",
  gender: "secret",
  targetGender: "secret",
  lifeStage: "secret",
  relation: "secret",
  status: "secret",
  blur: false,
};

// Fortune day in JST with the 04:00 reset (same rule as lib/time.ts)
function fortuneDay(offsetDays = 0): string {
  const ms = Date.now() + (9 - 4) * 3600_000 + offsetDays * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

// PRD G5: streak counter, monthly streak freeze, badges
test.describe("G5 streak and badges", () => {
  test("drawing today after missing yesterday uses the freeze and earns a badge", async ({ page }) => {
    await page.goto("/");
    // Drew 3 and 2 days ago, missed yesterday
    await page.evaluate(
      ([d3, d2]) => {
        const got = {
          zz1: { k: "daikichi", l: ["a"], d: d3, last: d3, s: "aaaaaaaaaa", n: 1 },
          zz2: { k: "daikichi", l: ["b"], d: d2, last: d2, s: "bbbbbbbbbb", n: 1 },
        };
        localStorage.setItem("koikoto:progress:v1", JSON.stringify({ got, days: [d3, d2], freezes: [] }));
      },
      [fortuneDay(-3), fortuneDay(-2)],
    );

    const { slug } = await (await page.request.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } })).json();
    await page.goto(`/result/${slug}`);

    const record = page.getByRole("region", { name: "記録" });
    await expect(record).toContainText("3日つづけてひいています");
    await expect(record).toContainText("お休みチケット");
    await expect(record).toContainText("三日つづけて");

    // Reloading does not show the badge as new again
    await page.reload();
    await expect(page.getByRole("region", { name: "記録" })).toContainText("3日つづけて");
    await expect(page.getByRole("region", { name: "記録" })).not.toContainText("新しいバッジ");

    await page.getByRole("link", { name: "図鑑とバッジを見る" }).click();
    await expect(page).toHaveURL(/\/collection#badges$/);
    const streak = page.getByRole("region", { name: "つづけてひいた日数" });
    await expect(streak).toContainText("3日");
    await expect(streak).toContainText("今月は使用済み");
    const badges = page.getByRole("region", { name: /バッジ/ });
    await expect(badges.getByText("（獲得済み）")).toHaveCount(2); // はじめの一枚 + 三日つづけて
  });
});
