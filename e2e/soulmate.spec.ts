import { expect, test } from "@playwright/test";

// ソウルメイト診断: checks input, playful score with a clear "for fun" note, kept only on the device
test("ソウルメイト診断: errors, score, same result again, inputs stay on the device and can be erased", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("koikoto:consent:v1", "declined"));
  const api: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) api.push(r.url());
  });
  await page.goto("/soulmate");
  await expect(page.getByRole("heading", { level: 1, name: "ソウルメイト診断" })).toBeVisible();
  await expect(page.getByText("遊びの診断です", { exact: false }).first()).toBeVisible();

  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();
  await expect(page.getByText("ニックネームを入力してください。")).toHaveCount(2);

  const a = page.getByRole("group", { name: "あなた" });
  const b = page.getByRole("group", { name: "気になる人" });
  await a.getByLabel("ニックネーム").fill("ゆい");
  await a.getByLabel("誕生月").selectOption("4");
  await a.getByLabel("誕生日").selectOption("12");
  await b.getByLabel("ニックネーム").fill("そら");
  await b.getByLabel("誕生月").selectOption("2");
  await b.getByLabel("誕生日").selectOption("30");
  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();
  await expect(page.getByText("誕生日（月と日）を選んでください。")).toBeVisible();
  await b.getByLabel("誕生日").selectOption("14");
  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();

  const ring = page.getByRole("img", { name: /ソウルメイト度 \d+%/ });
  await expect(ring).toBeVisible();
  const label = await ring.getAttribute("aria-label");
  const score = Number(label!.match(/(\d+)%/)![1]);
  expect(score).toBeGreaterThanOrEqual(60);
  expect(score).toBeLessThanOrEqual(99);
  await expect(page.getByText("この診断は遊びです", { exact: false })).toBeVisible();

  // inputs are remembered on this device; the same pair gives the same score
  await page.reload();
  await expect(page.getByRole("group", { name: "あなた" }).getByLabel("ニックネーム")).toHaveValue("ゆい");
  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();
  await expect(page.getByRole("img", { name: label! })).toBeVisible();

  await page.getByRole("button", { name: "入力を消す" }).click();
  await expect(page.getByRole("group", { name: "あなた" }).getByLabel("ニックネーム")).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("koikoto:soulmate:v1"))).toBeNull();
  expect(api).toEqual([]);
});
