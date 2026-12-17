import { expect, test } from "@playwright/test";

// Worry-theme guidance pages: internal links only, not in the sitemap yet.
test.describe("worry-theme guidance", () => {
  test("home chips -> index -> theme -> draw with the situation preselected", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "片思い中", exact: true }).click();
    await expect(page.getByRole("heading", { name: "片思い中のあなたへ" })).toBeVisible();
    await expect(page.getByText("やさしい小さな一歩")).toBeVisible();

    await page.getByRole("link", { name: "この気持ちで恋みくじをひく" }).click();
    await expect(page).toHaveURL(/\/draw\?status=kataomoi/);
    await expect(page.locator("#status-kataomoi")).toBeChecked();
  });

  test("index lists every theme and unknown slugs 404", async ({ page }) => {
    await page.goto("/worry");
    await expect(page.getByRole("heading", { name: "いまの気持ちに寄りそう言葉" })).toBeVisible();
    for (const title of ["片思い中のあなたへ", "返信待ちのあなたへ", "交際中のあなたへ", "失恋したばかりのあなたへ"]) {
      await expect(page.getByRole("link", { name: new RegExp(title) })).toBeVisible();
    }
    const res = await page.goto("/worry/nope");
    expect(res?.status()).toBe(404);
  });

  test("worry pages stay out of the sitemap while SEO work is deferred", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    expect(await res.text()).not.toContain("/worry");
  });
});
