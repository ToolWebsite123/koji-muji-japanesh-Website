import { expect, test } from "@playwright/test";

// Step 5: ふたり相性みくじ — names stay on the device, same pair = same result all day
test("ふたり相性みくじ: result with 解説 + 次の一歩, same result for the pair, image, names never sent", async ({ page }) => {
  const sentBodies: string[] = [];
  page.on("request", (r) => sentBodies.push(`${r.url()} ${r.postData() ?? ""}`));

  await page.goto("/aisho");
  await expect(page.getByRole("heading", { name: "ふたり相性みくじ" })).toBeVisible();
  // React must be running before typing
  await page.waitForFunction(() => document.querySelector("form") && Object.keys(document.querySelector("form")!).some((k) => k.startsWith("__react")));

  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(page.getByText("ニックネームを入れてね。").first()).toBeVisible();

  await page.getByLabel("あなたのニックネーム").fill("みずき");
  await page.getByLabel("相手のニックネーム").fill("そうた");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  const rank = page.locator("#aisho-rank");
  await expect(rank).toHaveText(/^(大吉|中吉|吉|小吉|末吉)$/);
  const first = await rank.textContent();
  const title = await page.locator("#aisho-result h2").textContent();
  await expect(page.getByRole("heading", { name: "解説" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "次の一歩" })).toBeVisible();

  // Image
  await page.getByRole("button", { name: "シェア用の画像を作る" }).click();
  const dialog = page.getByRole("dialog", { name: "相性みくじの画像" });
  await expect(dialog.getByRole("img")).toBeVisible();
  await dialog.getByRole("button", { name: "閉じる" }).click();

  // Names are remembered on this device; swapped order gives the same result
  await page.reload();
  await expect(page.getByLabel("あなたのニックネーム")).toHaveValue("みずき");
  await page.getByLabel("あなたのニックネーム").fill("ソウタ");
  await page.getByLabel("相手のニックネーム").fill("ミズキ");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(rank).toHaveText(first!);
  await expect(page.locator("#aisho-result h2")).toHaveText(title!);

  // Forget the names
  await page.getByRole("button", { name: "名前を消す" }).click();
  await expect(page.getByLabel("あなたのニックネーム")).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("koikoto:aisho:v1"))).toBeNull();

  // Nothing with the names ever left the browser
  const leaked = sentBodies.filter((s) => /みずき|そうた|ソウタ|ミズキ|%E3%81%BF%E3%81%9A%E3%81%8D/.test(s));
  expect(leaked).toEqual([]);
});
