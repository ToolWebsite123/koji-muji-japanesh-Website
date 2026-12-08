import { expect, test } from "@playwright/test";

// Step 9: 恋の言葉辞典
test("恋の言葉辞典: list, search (kana-insensitive), category filter, anchor and links", async ({ page }) => {
  await page.goto("/words");
  await expect(page.getByRole("heading", { name: "恋の言葉辞典" })).toBeVisible();
  await page.waitForFunction(() => Object.keys(document.querySelector("#words-q")!).some((k) => k.startsWith("__react")));
  const list = page.getByRole("definition").filter({ hasText: "ヒント" });
  const total = await list.count();
  expect(total).toBeGreaterThanOrEqual(30);

  await page.getByLabel("言葉をさがす").fill("キドク");
  await expect(page.locator("#kidoku-through")).toBeVisible();
  await expect(page.locator("#taian")).toHaveCount(0);
  await page.getByLabel("言葉をさがす").fill("zzzz");
  await expect(page.getByText("見つかりませんでした。")).toBeVisible();
  await page.getByLabel("言葉をさがす").fill("");

  await page.getByRole("button", { name: "おみくじ・暦" }).click();
  await expect(page.locator("#taian")).toBeVisible();
  await expect(page.locator("#kataomoi")).toHaveCount(0);
  await page.locator("#taian").getByRole("link", { name: "次の大安を見る" }).click();
  await expect(page).toHaveURL(/\/calendar$/);

  await page.goto("/words#myakuari");
  await expect(page.locator("#myakuari").getByRole("link", { name: "脈ありサインチェック" })).toHaveAttribute("href", "/signs");
});
