import { expect, test } from "@playwright/test";

// Step 11: Japanese 404 page (unknown path and unknown result)
test.describe("404 page", () => {
  for (const path of ["/kore-wa-nai", "/result/zzzzzzzzzz"]) {
    test(`unknown page ${path} -> 404 in Japanese with helpful links`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "ページが見つかりません" })).toBeVisible();
      await expect(page).toHaveTitle(/ページが見つかりません｜恋ことみくじ/);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
      const help = page.getByRole("navigation", { name: "よく使われるページ" });
      await expect(help.getByRole("link")).toHaveCount(4);
      // header, footer and bottom nav are still there
      await expect(page.getByRole("navigation", { name: "サイト情報" })).toBeVisible();
      await page.getByRole("link", { name: "トップへ戻る" }).click();
      await expect(page).toHaveURL(/\/$/);
    });
  }
});
