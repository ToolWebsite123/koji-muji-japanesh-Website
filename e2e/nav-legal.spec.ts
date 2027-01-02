import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { INDEXED_PAGES } from "../lib/seo-pages";

const FEATURES = ["/aisho", "/signs", "/words", "/post", "/collection", "/diary", "/voice"];

// Home carries the owner's long-form content; footer stays slim (main tools + site info)
test("home content, tool cards and footer links", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("恋みくじ｜無料の恋愛おみくじ診断｜恋ことみくじ");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "恋みくじ｜無料の恋愛おみくじ診断｜恋ことみくじ");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("恋みくじ");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("いまの恋に、やさしい一言を");
  await expect(page.getByRole("heading", { name: "恋みくじとは？" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "よくある質問" })).toBeVisible();
  // old home sections are gone
  await expect(page.getByRole("heading", { name: "ほかにも、こんな楽しみかた" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "いまの気持ちから読む" })).toHaveCount(0);
  const tools = page.getByRole("region", { name: "一緒に使える無料の占い・診断" });
  for (const href of ["/aisho", "/signs", "/love-type", "/shinnen", "/print", "/soulmate", "/kataomoi", "/fukuen", "/season", "/worry"]) {
    await expect(tools.locator(`a[href="${href}"]`)).toHaveCount(1);
  }
  // FAQ accordion + JSON-LD match the visible questions
  const faq = page.getByRole("region", { name: "よくある質問" });
  await expect(faq.locator("details")).toHaveCount(12);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  const faqLd = ld["@graph"].find((e: { "@type": string }) => e["@type"] === "FAQPage");
  expect(faqLd.mainEntity).toHaveLength(12);
  expect(faqLd.mainEntity[0].name).toBe("無料で使えますか？");
  // full @graph from the owner's doc section 8
  expect(ld["@graph"].map((e: { "@type": string }) => e["@type"])).toEqual([
    "WebSite",
    "Organization",
    "WebApplication",
    "HowTo",
    "FAQPage",
  ]);
  // Group B item 6: Organization defined once at #organization; WebSite
  // publisher references it by @id only
  const org = ld["@graph"].find((e: { "@type": string }) => e["@type"] === "Organization");
  expect(org["@id"]).toBe("https://www.koimikujido-omikujido.com/#organization");
  expect(ld["@graph"].filter((e: { "@type": string }) => e["@type"] === "Organization")).toHaveLength(1);
  const website = ld["@graph"].find((e: { "@type": string }) => e["@type"] === "WebSite");
  expect(website.publisher).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
  const app = ld["@graph"].find((e: { "@type": string }) => e["@type"] === "WebApplication");
  expect(app.applicationCategory).toBe("LifestyleApplication");
  expect(app.operatingSystem).toBe("Web");
  expect(app.isAccessibleForFree).toBe(true);
  expect(app.offers).toEqual({ "@type": "Offer", price: "0", priceCurrency: "JPY" });
  // meta description and JSON-LD description say the same thing, no accuracy claim
  const metaDescription = await page.locator('meta[name="description"]').getAttribute("content");
  expect(app.description).toBe(metaDescription);
  expect(metaDescription).not.toContain("当たる");
  // llms.txt (doc section 9) served as plain text
  const llms = await page.request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  expect(llms.headers()["content-type"]).toContain("text/plain");
  const llmsText = await llms.text();
  expect(llmsText).toContain("# 恋ことみくじ");
  // every indexed page is listed in llms.txt (audit issue 14), except
  // the board pages /post and /voice, which are gated on a public item
  // exactly like sitemap.xml (audit H8; agreement pinned in
  // e2e/board-sitemap.spec.ts)
  for (const p of INDEXED_PAGES) {
    if (p.path === "/" || p.path === "/post" || p.path === "/voice") continue;
    expect(llmsText, p.path).toContain(`https://www.koimikujido-omikujido.com${p.path})`);
  }
  // footer: slim (owner request) — main tools + site info only, two compact rows
  const footer = page.locator("footer");
  for (const name of ["占い・診断", "サイト情報"]) {
    await expect(footer.getByRole("navigation", { name, exact: true })).toBeVisible();
  }
  for (const href of [
    "/draw", "/aisho", "/signs", "/love-type", "/soulmate", "/kataomoi", "/fukuen", "/season", "/print", "/worry", "/calendar",
    "/tarot", "/tanjoubi", "/jinja", "/omikuji-junban",
    "/tools", "/history", "/post?tab=fortune", "/kotoba#minna-no-kotoba",
    "/faq", "/about-mikuji", "/contact", "/about", "/terms", "/privacy", "/external", "/disclaimer",
  ]) {
    await expect(footer.locator(`a[href="${href}"]`).first()).toBeVisible();
  }
  // guide pages left the footer; they stay reachable from header/tools
  // (season/print/worry are in the footer since Group B item 17)
  for (const href of ["/shinnen", "/words", "/collection", "/diary", "/voice"]) {
    await expect(footer.locator(`a[href="${href}"]`)).toHaveCount(0);
  }
  await expect(footer.getByText(new RegExp(`© ${new Date().getFullYear()} 恋ことみくじ`))).toBeVisible();
  // every linked page opens (no 404)
  for (const href of [...FEATURES, "/about-mikuji"]) {
    const res = await page.request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test("privacy, terms, external and FAQ describe posts, likes, reports, Turnstile and admin", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "(4) みんなの声・みんなの恋の声・みんなの恋ことば・恋の絵馬への投稿" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Cloudflare Turnstile/ })).toBeVisible();
  // Cloudflare Access was dropped for a code-protected admin door (batch 3)
  await expect(page.getByText("管理用の秘密鍵", { exact: false })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "見送った投稿・公開しない投稿" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "(9) ふたりみくじの共有リンク" })).toBeVisible();
  await expect(page.getByText("広告は掲載していません", { exact: false })).toBeVisible();

  await page.goto("/terms");
  await expect(page.getByRole("heading", { name: "第4条（投稿について）" })).toBeVisible();
  await expect(page.getByText("3件集まると自動で非表示", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: "第10条（準拠法・管轄）" })).toBeVisible();

  await page.goto("/external");
  await expect(page.getByRole("rowheader", { name: "サービス名" })).toHaveCount(2);
  await expect(page.getByText("Cloudflare Turnstile", { exact: false }).first()).toBeVisible();

  // Group A item 5: og:url on /about /contact /privacy, H2 ids, visible
  // breadcrumb on legal pages + /faq
  for (const [path, name] of [["/about", "運営者情報"], ["/contact", "お問い合わせ"], ["/privacy", "プライバシーポリシー"], ["/faq", "よくある質問"], ["/terms", "利用規約"], ["/external", "外部送信ポリシー"], ["/disclaimer", "免責事項"]] as const) {
    await page.goto(path);
    const crumbs = page.getByRole("navigation", { name: "パンくずリスト" });
    await expect(crumbs.getByRole("link", { name: "恋ことみくじ" }), path).toHaveAttribute("href", "/");
    await expect(crumbs, path).toContainText(name);
  }
  for (const path of ["/about", "/contact", "/privacy"]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:url"]'), path).toHaveAttribute("content", `https://www.koimikujido-omikujido.com${path}`);
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute("href", `https://www.koimikujido-omikujido.com${path}`);
  }
  for (const path of ["/about", "/privacy"]) {
    await page.goto(path);
    const ids = await page.locator("h2").evaluateAll((els) => els.map((e) => e.id));
    expect(ids.length, path).toBeGreaterThan(0);
    expect(ids.every(Boolean), `${path}: ${ids.join(",")}`).toBe(true);
    expect(new Set(ids).size, path).toBe(ids.length);
  }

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
