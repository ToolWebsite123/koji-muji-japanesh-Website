import { expect, test } from "@playwright/test";
import { hydrated } from "./ugc-helpers";

// 恋文 identity: ことり flies in with a letter, the wax seal opens it, the words are written in ink
test.describe("恋文 draw flow", () => {
  test("seal → letter is written in ink → スキップ shows everything", async ({ page }) => {
    await page.goto("/draw");
    await hydrated(page, "#nickname");
    await page.locator("#nickname").fill("ゆい");
    await page.getByRole("button", { name: "この内容でみくじをひく" }).click();

    const stage = page.getByRole("dialog", { name: "恋文が届きました" });
    await expect(stage).toBeVisible();
    await expect(stage.getByRole("status")).toContainText("ことりが恋文を運んでいます");
    // Seal works only after the letter has landed
    const seal = stage.getByRole("button", { name: "封蝋をタップしてひらく" });
    await expect(seal).toBeEnabled();
    await expect(stage.getByRole("status")).toContainText("封蝋をタップしてひらいてね");
    await seal.click();
    await expect(stage.getByRole("status")).toContainText("恋文をひらいています");

    await page.waitForURL(/\/result\/[a-z0-9]{10}$/); // ?letter=1 is removed from the address
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("To.ゆいさん");
    expect(await page.locator(".ink-char").count()).toBeGreaterThan(5);
    await page.getByRole("button", { name: "スキップ" }).click();
    await expect(page.locator("#letter-flow")).toHaveClass(/ink-done/);
    await expect(page.getByRole("button", { name: "スキップ" })).toHaveCount(0);

    // A reload shows the plain letter (no ink-writing again)
    await page.reload();
    await expect(page.locator(".ink-char")).toHaveCount(0);
    await expect(page.locator("article.letter-paper")).toContainText("ことりより");
  });

  test("スキップ on the envelope goes straight to the plain letter", async ({ page }) => {
    await page.goto("/draw");
    await hydrated(page, "#nickname");
    await page.getByRole("button", { name: "この内容でみくじをひく" }).click();
    await page.getByRole("dialog", { name: "恋文が届きました" }).getByRole("button", { name: "スキップ" }).click();
    await page.waitForURL(/\/result\/[a-z0-9]{10}$/);
    await expect(page.locator(".ink-char")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("To.あなた");
  });

  test("reduced motion: no flying, no seal, straight to the result", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/draw");
    await hydrated(page, "#nickname");
    await expect(page.locator("#motion-off")).toBeChecked();
    await page.getByRole("button", { name: "この内容でみくじをひく" }).click();
    await page.waitForURL(/\/result\/[a-z0-9]{10}$/);
    await expect(page.locator(".ink-char")).toHaveCount(0);
  });
});

test("ことり is on home and 404; 図鑑 shows sealed letters, never locks", async ({ page }) => {
  await page.goto("/");
  // Home hero is the shrine-box illustration now; ことり sits in the footer
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(page.locator("footer svg[viewBox='0 0 120 100']").first()).toBeVisible();
  await page.goto("/kore-wa-nai");
  await expect(page.locator("main svg[viewBox='0 0 120 100']").first()).toBeVisible();
  await page.goto("/collection");
  await expect(page.getByText("ことりのレターボックス")).toBeVisible();
  await expect(page.locator(".envelope-sealed").first()).toBeVisible();
  await expect(page.getByText(/ロック|有料|ログイン/)).toHaveCount(0);
});

test("sky colors follow the time of day in Japan", async ({ page }) => {
  await page.goto("/");
  const sky = await page.evaluate(() => document.documentElement.dataset.sky);
  const h = new Date(Date.now() + 9 * 3600_000).getUTCHours();
  const want = h >= 5 && h < 10 ? "morning" : h >= 10 && h < 16 ? "day" : h >= 16 && h < 19 ? "evening" : "night";
  expect(sky).toBe(want);
  await expect(page.locator(".sky")).toHaveCount(1);
});
