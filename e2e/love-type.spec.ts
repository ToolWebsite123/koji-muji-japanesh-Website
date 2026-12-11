import { expect, test } from "@playwright/test";

// 恋愛タイプ診断: 12 questions, back button, one of 8 types, kept on the device, share image, no requests
test("恋愛タイプ診断: answer 12 questions, see a type, reload keeps it, retake", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("koikoto:consent:v1", "declined"));
  const api: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) api.push(r.url());
  });
  await page.goto("/love-type");
  await expect(page.getByRole("heading", { level: 1, name: "恋愛タイプ診断" })).toBeVisible();
  await expect(page.getByRole("region", { name: "8つの恋愛タイプ" }).getByRole("listitem")).toHaveCount(8);

  const quiz = page.getByRole("region", { name: "気になる人ができたら？" });
  await expect(quiz.getByText("質問 1 / 12")).toBeVisible();
  await quiz.getByRole("button", { name: "自分から話しかけてみる" }).click();
  await expect(page.getByText("質問 2 / 12")).toBeVisible();
  await page.getByRole("button", { name: "ひとつ前の質問にもどる" }).click();
  await expect(page.getByText("質問 1 / 12")).toBeVisible();
  // all first answers → ひだまりことり
  for (let i = 0; i < 12; i++) {
    await expect(page.getByText(`質問 ${i + 1} / 12`)).toBeVisible();
    await page.locator('section[aria-labelledby="q-text"] button').first().click();
  }
  await expect(page.locator("#type-name")).toHaveText("ひだまりことり");
  await expect(page.getByRole("region", { name: "相性のいいタイプ" })).toContainText("こもれびことり");

  await page.reload();
  await expect(page.locator("#type-name")).toHaveText("ひだまりことり");
  await page.getByRole("button", { name: "シェア用の画像を作る" }).click();
  const img = page.getByRole("dialog").getByRole("img");
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1920]);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "もう一度診断する" }).click();
  await expect(page.getByText("質問 1 / 12")).toBeVisible();
  expect(api).toEqual([]);
});
