import { expect, test } from "@playwright/test";
import { hydrated } from "./ugc-helpers";

// PRD G7: installable (manifest + icons), offline page via service worker
test.describe("G7 PWA", () => {
  test("manifest and icons are served", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    expect(href).toBe("/manifest.webmanifest");
    const manifest = await (await request.get(href!)).json();
    expect(manifest).toMatchObject({ name: "恋ことみくじ", display: "standalone", lang: "ja", start_url: expect.any(String) });
    // Splash/chrome colors match the default dark theme: wine primary + dark page bg
    // (app/globals.css --color-primary / dark --color-bg; audit issue 7)
    expect(manifest.theme_color).toBe("#590d22");
    expect(manifest.background_color).toBe("#150a0e");
    const purposes = manifest.icons.map((i: { purpose: string }) => i.purpose);
    expect(purposes).toEqual(expect.arrayContaining(["any", "maskable"]));
    for (const icon of manifest.icons) {
      const res = await request.get(icon.src);
      expect(res.status(), icon.src).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/png");
    }
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/icons/apple-touch-icon.png");
    // /favicon.ico (same design as favicon.svg) for browsers that ask for it by default
    await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);
    const ico = await request.get("/favicon.ico");
    expect(ico.status()).toBe(200);
    const icoBody = await ico.body();
    expect(icoBody.readUInt16LE(0)).toBe(0); // reserved
    expect(icoBody.readUInt16LE(2)).toBe(1); // type: icon
    expect(icoBody.readUInt16LE(4)).toBe(3); // 16/32/48 px images
  });

  test("offline: visited public pages still open, personal pages are never saved", async ({ page, context }) => {
    await page.goto("/calendar");
    // Wait until the service worker controls the page
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((r) => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }));
      }
    });
    // Visit a public page once while online so it is saved
    await page.goto("/calendar");
    await expect
      .poll(() => page.evaluate(async () => !!(await caches.match("/calendar", { ignoreVary: true, ignoreSearch: true }))), { timeout: 10_000 })
      .toBe(true);
    // Personal pages (audit C4) must not be saved: visit one, then check
    // no copy exists in any cache
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "恋みくじの履歴" })).toBeVisible();
    await page.waitForTimeout(500);
    expect(
      await page.evaluate(async () => !!(await caches.match("/history", { ignoreVary: true, ignoreSearch: true }))),
    ).toBe(false);

    await context.setOffline(true);
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "いまはオフラインです" })).toHaveCount(0);
    // The personal page has no saved copy, so offline shows /offline
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "いまはオフラインです" })).toBeVisible();

    await page.goto("/faq");
    await expect(page.getByRole("heading", { name: "いまはオフラインです" })).toBeVisible();
    await expect(page.getByRole("button", { name: "もう一度読み込む" })).toBeVisible();

    await hydrated(page, "main button");
    await context.setOffline(false);
    await page.getByRole("button", { name: "もう一度読み込む" }).click();
    await expect(page.getByRole("heading", { name: "よくある質問" })).toBeVisible();
  });

  // Regression (2026-12-20): online, the home page showed /offline. The
  // pages cache was versioned, so every deploy wiped the saved home page
  // and one failed request fell back to /offline. Now the home page is
  // saved at install and the pages cache survives deploys.
  test("home page is saved at install and opens offline, online reload stays home", async ({ page, context }) => {
    await page.goto("/");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((r) => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }));
      }
    });
    await expect
      .poll(() => page.evaluate(async () => !!(await caches.match("/", { ignoreVary: true, ignoreSearch: true }))), { timeout: 10_000 })
      .toBe(true);
    // The saved copy lives in the pages cache (renamed once in audit C4
    // so old personal-page copies were dropped; not versioned per deploy)
    const cacheNames = await page.evaluate(async () => caches.keys());
    expect(cacheNames).toContain("kk-pages-v2");
    expect(cacheNames).not.toContain("kk-pages");

    await context.setOffline(true);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "いまはオフラインです" })).toHaveCount(0);
    await expect(page.locator("main")).toContainText("恋みくじ");

    await context.setOffline(false);
    await page.reload();
    await expect(page.getByRole("heading", { name: "いまはオフラインです" })).toHaveCount(0);
    await expect(page.locator("main")).toContainText("恋みくじ");
  });
});
