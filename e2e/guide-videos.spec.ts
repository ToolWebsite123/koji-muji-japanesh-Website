import { expect, test } from "@playwright/test";

// Guide videos on their own pages (2027-01-01 owner order: home back to
// the old order, har video usi page mein). /guide keeps all 11.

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
    const video = page.locator('video source[src="/videos/home-draw.mp4"]');
    await expect(video).toHaveCount(1);
  });

  test("each page carries its own lazy video with poster", async ({ page }) => {
    for (const [path, slug] of PAGES) {
      await page.goto(path);
      const video = page.locator(`video:has(source[src="/videos/${slug}.mp4"])`);
      await expect(video, path).toHaveCount(1);
      await expect(video, path).toHaveAttribute("preload", "none");
      await expect(video, path).toHaveAttribute("poster", `/videos/posters/${slug}.jpg`);
    }
  });

  test("/guide still lists all 11 videos", async ({ page }) => {
    await page.goto("/guide");
    await expect(page.locator("video")).toHaveCount(11);
  });
});
