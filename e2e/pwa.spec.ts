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
  });

  test("offline: visited pages still open, others show /offline", async ({ page, context }) => {
    await page.goto("/calendar");
    // Wait until the service worker controls the page
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((r) => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }));
      }
    });
    // Visit once while online so the page is saved
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "恋みくじの履歴" })).toBeVisible();
    // The worker saves the copy in the background: wait until it is really there
    await expect
      .poll(() => page.evaluate(async () => !!(await caches.match("/history", { ignoreVary: true, ignoreSearch: true }))), { timeout: 10_000 })
      .toBe(true);

    await context.setOffline(true);
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "恋みくじの履歴" })).toBeVisible();

    await page.goto("/faq");
    await expect(page.getByRole("heading", { name: "いまはオフラインです" })).toBeVisible();
    await expect(page.getByRole("button", { name: "もう一度読み込む" })).toBeVisible();

    await hydrated(page, "main button");
    await context.setOffline(false);
    await page.getByRole("button", { name: "もう一度読み込む" }).click();
    await expect(page.getByRole("heading", { name: "よくある質問" })).toBeVisible();
  });
});
