import { expect, test } from "@playwright/test";

// 季節の恋みくじ: special design in season (sakura/tanabata/halloween/christmas/valentine JST), "coming soon" otherwise
test("季節の恋みくじ: coming soon outside the season, one message per day inside", async ({ page }) => {
  await page.goto("/season");
  await expect(page.getByRole("heading", { level: 1, name: "季節の恋みくじ" })).toBeVisible();
  const soon = page.getByRole("heading", { name: "ただいま準備中です" });
  if (await soon.isVisible()) {
    const section = page.getByRole("region", { name: "ただいま準備中です" });
    await expect(section).toContainText(/次は(さくら|七夕|ハロウィン|クリスマス|バレンタイン)恋みくじ/);
    await expect(section).toContainText(/あと\d+日/);
    await expect(section.locator(".season-sakura")).toContainText("3月20日〜4月10日");
    await expect(section.locator(".season-tanabata")).toContainText("7月1日〜7月7日");
    await expect(section.locator(".season-halloween")).toContainText("10月25日〜10月31日");
    await expect(section.locator(".season-christmas")).toContainText("12月20日〜12月25日");
    await expect(section.locator(".season-valentine")).toContainText("2月1日〜2月14日");
    await expect(page.getByRole("button", { name: /恋みくじをひく/ })).toHaveCount(0);
  } else {
    await page.getByRole("button", { name: /(さくら|七夕|ハロウィン|クリスマス|バレンタイン)恋みくじをひく/ }).click();
    const level = await page.locator("#season-level").textContent();
    await page.reload();
    await expect(page.locator("#season-level")).toHaveText(level!);
  }
});
