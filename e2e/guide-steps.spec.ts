import { expect, test } from "@playwright/test";

// Arrow step images on their own pages (2027-01-01 owner order: videos
// hatao, arrow wali step images). Each page shows 3 step screenshots;
// mobile gets the mobile screenshot, desktop the desktop one via
// <picture>. No <video> anywhere. /guide collects all 11 guides.

const PAGES: Array<[string, string]> = [
  ["/draw", "home-draw"],
  ["/aisho", "aisho"],
  ["/signs", "signs"],
  ["/love-type", "love-type"],
  ["/calendar", "calendar"],
  ["/tarot", "tarot"],
  ["/tanjoubi", "tanjoubi-seiza"],
  ["/seiza", "tanjoubi-seiza"],
  ["/column", "column"],
  ["/ema", "ema"],
  ["/collection", "collection-history"],
  ["/tools", "tools"],
];

test.describe("arrow step images on their own pages", () => {
  test("home: old order, stats+news before FAQ, step images in 引き方", async ({ page }) => {
    await page.goto("/");
    const headings = await page.locator("h2").allTextContents();
    const at = (text: string) => headings.findIndex((h) => h.includes(text));
    expect(at("恋みくじとは？")).toBeGreaterThanOrEqual(0);
    expect(at("恋みくじとは？")).toBeLessThan(at("お知らせ"));
    expect(at("お知らせ")).toBeLessThan(at("よくある質問"));
    await expect(page.locator('img[src="/guide-steps/home-draw-1.webp"]')).toHaveCount(1);
    await expect(page.locator("video")).toHaveCount(0);
  });

  test("mobile: each page shows its 3 mobile step images, no video", async ({ page }) => {
    // Default E2E viewport is 390px wide (below md).
    for (const [path, slug] of PAGES) {
      await page.goto(path);
      for (let i = 1; i <= 3; i++) {
        const img = page.locator(`img[src="/guide-steps/${slug}-${i}.webp"]`);
        await expect(img, `${path} step ${i}`).toHaveCount(1);
        await expect(img, `${path} step ${i}`).toHaveAttribute("loading", "lazy");
        const source = page.locator(`source[srcset="/guide-steps/${slug}-${i}-desktop.webp"]`);
        await expect(source, `${path} step ${i} desktop source`).toHaveCount(1);
      }
      await expect(page.locator("video"), path).toHaveCount(0);
    }
  });

  test("desktop: desktop screenshots are the ones loaded", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const [path, slug] of PAGES.slice(0, 4)) {
      await page.goto(path);
      const img = page.locator(`img[src="/guide-steps/${slug}-1.webp"]`);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(async () => img.evaluate((el: HTMLImageElement) => el.currentSrc), { timeout: 15_000 })
        .toContain(`/guide-steps/${slug}-1-desktop.webp`);
    }
  });

  test("/guide lists all 11 guides with 33 step images, no video", async ({ page }) => {
    await page.goto("/guide");
    await expect(page.locator('img[src^="/guide-steps/"]')).toHaveCount(33);
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "使い方ガイド" })).toBeVisible();
  });
});
