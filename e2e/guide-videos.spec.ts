import { expect, test } from "@playwright/test";

// Guide videos on their own pages (2027-01-01 owner orders: har video usi
// page mein; desktop par desktop jaisi video, mobile par mobile jaisi).
// Each slug has a mobile 9:16 cut (<slug>.mp4, visible below md) and a
// desktop 16:9 cut (<slug>-desktop.mp4, visible at md and up). /guide
// keeps all 11 pairs.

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

test.describe("guide videos on their own pages", () => {
  test("home: old order, stats+news before FAQ, video in 引き方", async ({ page }) => {
    await page.goto("/");
    const headings = await page.locator("h2").allTextContents();
    const at = (text: string) => headings.findIndex((h) => h.includes(text));
    expect(at("恋みくじとは？")).toBeGreaterThanOrEqual(0);
    expect(at("恋みくじとは？")).toBeLessThan(at("お知らせ"));
    expect(at("お知らせ")).toBeLessThan(at("よくある質問"));
    await expect(page.locator('video source[src="/videos/home-draw.mp4"]')).toHaveCount(1);
    await expect(page.locator('video source[src="/videos/home-draw-desktop.mp4"]')).toHaveCount(1);
  });

  test("mobile: each page shows its 9:16 cut, desktop cut hidden", async ({ page }) => {
    // Default E2E viewport is 390px wide (below md).
    for (const [path, slug] of PAGES) {
      await page.goto(path);
      const mobile = page.locator(`video:has(source[src="/videos/${slug}.mp4"])`);
      await expect(mobile, path).toHaveCount(1);
      await expect(mobile, path).toBeVisible();
      await expect(mobile, path).toHaveAttribute("preload", "none");
      await expect(mobile, path).toHaveAttribute("poster", `/videos/posters/${slug}.jpg`);
      const desktop = page.locator(`video:has(source[src="/videos/${slug}-desktop.mp4"])`);
      await expect(desktop, path).toHaveCount(1);
      await expect(desktop, path).toBeHidden();
      await expect(desktop, path).toHaveAttribute("poster", `/videos/posters/${slug}-desktop.jpg`);
    }
  });

  test("desktop: 16:9 cut visible, mobile cut hidden", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const [path, slug] of PAGES) {
      await page.goto(path);
      const desktop = page.locator(`video:has(source[src="/videos/${slug}-desktop.mp4"])`);
      await expect(desktop, path).toBeVisible();
      const box = await desktop.boundingBox();
      expect(box, path).not.toBeNull();
      // 16:9 shape on desktop.
      expect(Math.abs(box!.width / box!.height - 16 / 9), path).toBeLessThan(0.05);
      const mobile = page.locator(`video:has(source[src="/videos/${slug}.mp4"])`);
      await expect(mobile, path).toBeHidden();
    }
  });

  test("/guide lists all 11 pairs, right cut per width", async ({ page }) => {
    await page.goto("/guide");
    await expect(page.locator("video")).toHaveCount(22);
    await expect(page.locator("video:visible")).toHaveCount(11);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.locator("video:visible")).toHaveCount(11);
    const firstVisible = page.locator("video:visible").first();
    await expect(firstVisible).toHaveAttribute("poster", /-desktop\.jpg$/);
  });
});
