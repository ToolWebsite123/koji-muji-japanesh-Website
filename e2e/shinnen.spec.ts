import { expect, test } from "@playwright/test";

// 新年恋みくじ: one per year per device, 12 months, New Year share image, nothing sent to the server
test("新年恋みくじ: draw once, same result after reload, 12 months, share image", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("koikoto:consent:v1", "declined"));
  const apiCalls: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) apiCalls.push(r.url());
  });
  await page.goto("/shinnen");
  await expect(page.getByRole("heading", { level: 1, name: "新年恋みくじ" })).toBeVisible();
  await page.getByRole("button", { name: "新年恋みくじをひく" }).click();

  const months = page.getByRole("region", { name: /12か月の恋ごよみ/ }).getByRole("listitem");
  await expect(months).toHaveCount(12);
  await expect(page.getByText("追い風", { exact: false }).first()).toBeVisible();
  const level = await page.locator("#shinnen-level").textContent();
  const first = await months.first().textContent();

  await page.reload();
  await expect(page.getByRole("button", { name: "新年恋みくじをひく" })).toHaveCount(0);
  await expect(page.locator("#shinnen-level")).toHaveText(level!);
  await expect(months.first()).toHaveText(first!);

  await page.getByRole("button", { name: "シェア用の画像を作る" }).click();
  const img = page.getByRole("dialog").getByRole("img");
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1920]);
  expect(apiCalls).toEqual([]);
});

test("新年恋みくじ with reduced motion shows the result at once", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/shinnen");
  await page.getByRole("button", { name: "新年恋みくじをひく" }).click();
  await expect(page.locator("#shinnen-level")).toBeVisible({ timeout: 500 });
  await ctx.close();
});
