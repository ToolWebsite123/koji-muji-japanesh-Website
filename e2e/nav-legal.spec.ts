import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const FEATURES = ["/aisho", "/signs", "/words", "/post", "/collection", "/diary", "/voice"];

// Step 12: every feature is reachable from home and footer; legal pages cover UGC, likes, reports, Turnstile, admin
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

test("privacy, terms, external and FAQ describe posts, likes, reports, Turnstile and admin", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "(4) みんなの声・みんなの恋の声への投稿" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Cloudflare Turnstile/ })).toBeVisible();
  // Cloudflare Access was dropped for a code-protected admin door (batch 3)
  await expect(page.getByText("管理用の秘密鍵", { exact: false })).toBeVisible();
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

// Owner fix 5: the three features are in the header, not only in the footer
const HEADER = [
  ["相性みくじ", "/aisho"],
  ["脈ありサイン", "/signs"],
  ["みんなの声", "/voice"],
] as const;

test("wide screen: header links to 相性みくじ, 脈ありサイン, みんなの声", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("banner").getByRole("navigation", { name: "メインメニュー" });
  for (const [label, href] of HEADER) {
    await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
  }
  await expect(page.getByText("メニュー", { exact: true })).toBeHidden();
  await page.goto("/signs");
  await expect(nav.getByRole("link", { name: "脈ありサイン", exact: true })).toHaveAttribute("aria-current", "page");
});

test("phone: the header menu opens, links work, closes with Escape and after a tap", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.waitForFunction(() => Object.keys(document.querySelector("summary")!).some((k) => k.startsWith("__react")));
  const button = page.getByRole("banner").getByText("メニュー", { exact: true });
  const menu = page.getByRole("navigation", { name: "すべてのメニュー" });
  await expect(menu).toBeHidden();
  await button.click();
  for (const [label, href] of HEADER) {
    await expect(menu.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
  }
  const a11y = await new AxeBuilder({ page }).include("header").analyze();
  expect(a11y.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await button.click();
  await menu.getByRole("link", { name: "みんなの声", exact: true }).click();
  await expect(page).toHaveURL(/\/voice$/);
  await expect(menu).toBeHidden();
});
