import { expect, test } from "@playwright/test";

// Step 10: trust page explains the real rules (numbers come from lib/draw.ts)
test("恋ことみくじのしくみ: rules, free, no AI, data, linked from footer and /words", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "サイト情報" }).getByRole("link", { name: "恋ことみくじのしくみ" }).click();
  await expect(page).toHaveURL(/\/about-mikuji$/);
  await expect(page.getByRole("heading", { level: 1, name: "恋ことみくじのしくみ" })).toBeVisible();
  for (const h of ["結果はどうやって決まるの？", "大安の日のルール", "ぜんぶ無料です", "あやしい勧誘はしません", "データの扱い"]) {
    await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
  }
  const odds = page.getByRole("table");
  await expect(odds.getByRole("row", { name: "大吉 25% 80%", exact: true })).toBeVisible();
  await expect(odds.getByRole("row", { name: "大凶 7% 2%", exact: true })).toBeVisible();
  await expect(odds.getByRole("row")).toHaveCount(7);
  await expect(page.getByText("80%に上がります", { exact: false })).toBeVisible();
  await expect(page.getByText("サイトの中でAIが文章を作ることはなく", { exact: false })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/about-mikuji$/);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/about-mikuji$/);

  await page.goto("/faq");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/faq$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/faq$/);
  // Every h2 on /faq has an id
  const faqH2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(faqH2Ids.length).toBeGreaterThan(0);
  expect(faqH2Ids.every((id) => id.length > 0)).toBe(true);
  await expect(page.locator("h2#still-unsolved")).toHaveText("解決しないときは");

  await page.goto("/words#omikuji");
  const link = page.locator('a[href="/about-mikuji"]').first();
  await expect(link).toHaveCount(1);
});
