import { expect, test } from "@playwright/test";
import { SITE_URL } from "../lib/site-url";
import { WORRY_THEMES } from "../lib/worry";

// Worry-theme guidance pages: support/guide pages with their own metadata,
// indexable and in sitemap/llms (owner change 2026-12-21 cancelled the
// Group A noindex; WORRY_INDEXABLE=true, lib/seo-pages.ts). Each theme
// page carries >=1200 Japanese chars and 4 FAQs matching its FAQPage
// JSON-LD. They never target 片思い占い (/kataomoi) or 復縁占い
// (/fukuen); the kataomoi/fukuen guides link to the main tool page.
test.describe("worry-theme guidance", () => {
  test("index -> theme -> draw with the situation preselected", async ({ page }) => {
    await page.goto("/worry");
    await expect(page.getByRole("heading", { name: "いまの気持ちに寄りそう言葉" })).toBeVisible();
    await page.getByRole("link", { name: /片思い中のあなたへ/ }).click();
    await expect(page.getByRole("heading", { name: "片思い中のあなたへ" })).toBeVisible();
    await expect(page.getByText("やさしい小さな一歩")).toBeVisible();

    await page.getByRole("link", { name: "この気持ちで恋みくじをひく" }).click();
    await expect(page).toHaveURL(/\/draw\?status=kataomoi/);
    await expect(page.locator("#status-kataomoi")).toBeChecked();
  });

  test("every worry page has its own title, description and canonical; unknown slugs 404", async ({ page }) => {
    await page.goto("/worry");
    await expect(page).toHaveTitle("恋の悩みガイド｜いまの気持ちに寄りそう言葉｜恋ことみくじ");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/worry`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /読みもの/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

    for (const theme of WORRY_THEMES) {
      await page.goto(`/worry/${theme.slug}`);
      await expect(page).toHaveTitle(theme.metaTitle);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", theme.metaDescription);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/worry/${theme.slug}`);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", theme.metaTitle);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      // 4 visible FAQs, matching the FAQPage JSON-LD word for word
      const faq = page.getByRole("region", { name: "よくある質問" });
      await expect(faq.locator("details")).toHaveCount(4);
      const ld = await page.evaluate(() => {
        const el = document.querySelector('script[type="application/ld+json"]');
        return el ? JSON.parse(el.textContent ?? "{}") : null;
      });
      const faqPage = ld["@graph"].find((n: { "@type": string }) => n["@type"] === "FAQPage");
      expect(faqPage.mainEntity).toHaveLength(4);
      for (const [i, f] of theme.faqs.entries()) {
        expect(faqPage.mainEntity[i].name).toBe(f.q);
        expect(faqPage.mainEntity[i].acceptedAnswer.text).toBe(f.a);
        await expect(faq).toContainText(f.q);
      }
      await expect(page.getByText("最終更新日：2026年12月21日")).toBeVisible();
      // cannibalization: guide titles never target the main tool keywords
      expect(theme.metaTitle).not.toContain("片思い占い");
      expect(theme.metaTitle).not.toContain("復縁占い");
    }

    const res = await page.goto("/worry/nope");
    expect(res?.status()).toBe(404);
  });

  test("kataomoi/fukuen guides link prominently to the main tool page (no redirect)", async ({ page }) => {
    await page.goto("/worry/kataomoi");
    await expect(page).toHaveURL(/\/worry\/kataomoi$/);
    await expect(page.getByRole("link", { name: /片思い占いはこちら/ })).toHaveAttribute("href", "/kataomoi");

    await page.goto("/worry/fukuen");
    await expect(page).toHaveURL(/\/worry\/fukuen$/);
    await expect(page.getByRole("link", { name: /復縁占いはこちら/ })).toHaveAttribute("href", "/fukuen");
  });

  test("worry pages are in the sitemap and llms.txt (WORRY_INDEXABLE=true); /draw stays out", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain(`${SITE_URL}/worry</loc>`);
    for (const theme of WORRY_THEMES) {
      expect(xml).toContain(`${SITE_URL}/worry/${theme.slug}</loc>`);
    }
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toContain("koimikujido-omikujido.com/worry)");
    expect(llms).not.toContain("koimikujido-omikujido.com/draw");
  });
});
