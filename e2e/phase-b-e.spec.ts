import { expect, test } from "@playwright/test";

// Phase B-E (2027-01-01): result extras/poem/stamp, slip choice,
// column hub, aisho methods + %, daily seiza, ema wall, recap/push.

test.describe("Phase B-E", () => {
  test("draw form offers slip choice", async ({ page }) => {
    await page.goto("/draw");
    await expect(page.getByText("札を自分で選ぶ")).toBeVisible();
    await page.getByRole("button", { name: "7番" }).click();
    await expect(page.getByText("7番の札を選びました")).toBeVisible();
  });

  test("column hub and seasonal columns", async ({ page, request }) => {
    await page.goto("/column");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const slug of ["valentine-kokuhaku", "white-day-okaeshi", "tanabata-negai", "natsu-matsuri-kokuhaku", "sotsugyo-kokuhaku", "kekka-no-mikata"]) {
      const res = await request.get(`/column/${slug}`);
      expect(res.status(), slug).toBe(200);
    }
  });

  test("aisho methods pages and daily seiza", async ({ page, request }) => {
    for (const path of ["/aisho/gogyo", "/aisho/seimei", "/aisho/kyusei", "/aisho/suuhi", "/seiza"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
    }
    await page.goto("/seiza");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("ema wall page and API shape", async ({ page, request }) => {
    await page.goto("/ema");
    await expect(page.getByRole("heading", { name: /恋の絵馬/, level: 1 })).toBeVisible();
    await expect(page.getByText("絵馬を書く")).toBeVisible();
    const res = await request.get("/api/ema");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(Array.isArray(body.items)).toBe(true);
  });

  test("push API honestly reports configuration", async ({ request }) => {
    const res = await request.get("/api/push");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.configured).toBe("boolean");
    if (!body.configured) expect(body.publicKey).toBeNull();
  });

  test("sitemap split files and new pages listed", async ({ request }) => {
    const main = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/column", "/seiza", "/ema", "/aisho/gogyo"]) {
      expect(main, path).toContain(`<loc>https://koimikujido.com${path}</loc>`);
    }
    for (const file of ["/sitemap-pages.xml", "/sitemap-kotoba.xml", "/sitemap-love-type.xml"]) {
      const res = await request.get(file);
      expect(res.status(), file).toBe(200);
      expect(await res.text()).toContain("<urlset");
    }
  });

  test("history shows recap and reminder sections", async ({ page }) => {
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "恋みくじの履歴" })).toBeVisible();
    await expect(page.getByText(/今月のまとめ|月.*まとめ|リマインダー/).first()).toBeVisible();
  });
});
