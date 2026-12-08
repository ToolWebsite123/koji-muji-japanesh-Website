import { expect, test } from "@playwright/test";

const FEATURES = ["/aisho", "/signs", "/words", "/post", "/collection", "/diary", "/voice"];

// Step 12: every feature is reachable from home and footer; legal pages cover UGC, likes, reports, Turnstile, Access
test("home cards and footer link to every feature", async ({ page }) => {
  await page.goto("/");
  const more = page.getByRole("region", { name: "ほかにも、こんな楽しみかた" });
  for (const href of FEATURES) await expect(more.locator(`a[href="${href}"]`)).toHaveCount(1);
  await expect(more.locator('a[href="/about-mikuji"]')).toHaveCount(1);
  const fun = page.getByRole("navigation", { name: "楽しむ" });
  for (const href of FEATURES) await expect(fun.locator(`a[href="${href}"]`)).toHaveCount(1);
  // every linked page opens (no 404)
  for (const href of [...FEATURES, "/about-mikuji"]) {
    const res = await page.request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test("privacy, terms, external and FAQ describe posts, likes, reports, Turnstile and Access", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "(4) みんなの声・みんなの恋の声への投稿" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Cloudflare Turnstile/ })).toBeVisible();
  await expect(page.getByText("Cloudflare Access", { exact: false })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "見送った投稿・公開しない投稿" })).toBeVisible();

  await page.goto("/terms");
  await expect(page.getByRole("heading", { name: "第4条（投稿について）" })).toBeVisible();
  await expect(page.getByText("3件集まると自動で非表示", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: "第10条（準拠法・管轄）" })).toBeVisible();

  await page.goto("/external");
  await expect(page.getByRole("rowheader", { name: "サービス名" })).toHaveCount(2);
  await expect(page.getByText("Cloudflare Turnstile", { exact: false }).first()).toBeVisible();

  await page.goto("/faq");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  const qs = ld.mainEntity.map((e: { name: string }) => e.name);
  expect(qs).toContain("投稿すると、すぐに公開されますか？");
  expect(qs).toContain("AIで占っていますか？");
});
