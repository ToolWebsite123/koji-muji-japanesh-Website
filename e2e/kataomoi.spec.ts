import { expect, test } from "@playwright/test";

// /kataomoi: guide + tool page for 片思い占い (tab "13 Kataomoi").
// 脈あり diagnosis stays on /signs; this page links there.
test.describe("kataomoi page", () => {
  test("hero, guide cards, body sections and FAQ render", async ({ page }) => {
    const res = await page.goto("/kataomoi");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/片思い占い/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("heading", { name: "こんな気持ち、ありませんか" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "やさしい小さな一歩" })).toBeVisible();
    for (const id of ["yarikata", "kekka", "kanau", "myaku", "shindan", "toha", "ataru", "kokuhaku", "line", "chugakusei", "akirameru", "hoka", "faq"]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await expect(page.locator("main details")).toHaveCount(9);
  });

  test("CTA opens the draw with 片思い中 preselected", async ({ page }) => {
    await page.goto("/kataomoi");
    await page.getByRole("link", { name: "片思い中で恋みくじをひく" }).click();
    await expect(page).toHaveURL(/\/draw\?status=kataomoi/);
    await expect(page.locator("#status-kataomoi")).toBeChecked();
  });

  test("JSON-LD parses and FAQ matches the visible questions", async ({ page }) => {
    await page.goto("/kataomoi");
    const graphs = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent ?? "{}")),
    );
    const types = graphs.flatMap((g) => (g["@graph"] ?? []).map((n: { "@type": string }) => n["@type"]));
    expect(types).toEqual(expect.arrayContaining(["WebApplication", "BreadcrumbList", "HowTo", "ItemList", "FAQPage"]));
    const faq = graphs.flatMap((g) => g["@graph"] ?? []).find((n: { "@type": string }) => n["@type"] === "FAQPage");
    expect(faq.mainEntity).toHaveLength(9);
  });

  test("indexable: canonical, sitemap and llms.txt list it; no noindex", async ({ page, request }) => {
    await page.goto("/kataomoi");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/kataomoi$/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/kataomoi");
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toContain("https://www.koimikujido-omikujido.com/kataomoi");
  });

  test("internal links: signs, aisho, worry guide and tools hub", async ({ page }) => {
    await page.goto("/kataomoi");
    await expect(page.locator('main a[href="/signs"]:visible').first()).toBeVisible();
    await expect(page.locator('main a[href="/aisho"]:visible').first()).toBeVisible();
    await expect(page.locator('main a[href="/worry/kataomoi"]:visible').first()).toBeVisible();
    await page.goto("/tools");
    // Scope to main: the footer also has a 片思い占い link with the same name.
    const toolsCard = page.locator("main").getByRole("link", { name: /片思い占い/ });
    await expect(toolsCard).toBeVisible();
    await expect(toolsCard).toHaveAttribute("href", "/kataomoi");
    await page.goto("/worry/kataomoi");
    await expect(page.getByRole("link", { name: "片思い占い →" })).toBeVisible();
  });
});

test("Phase 5: 諦めるべき？セルフチェック is gentle, browser-only, boundary respected", async ({ page }) => {
  await page.goto("/kataomoi#akirameru");
  await expect(page.getByRole("heading", { name: /諦めるべき/ })).toBeVisible();
  const api: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/")) api.push(r.url()); });
  await page.getByRole("button", { name: "結果を見る" }).click();
  await expect(page.getByText("まだ答えていない質問があります。全部に答えてから押してください。")).toBeVisible();
  for (const label of [
    "うれしくて、元気が出る",
    "両方から自然に話しかけ合っている",
    "断られた・避けられている・ブロックされた",
    "勉強や趣味も楽しめている",
    "ゆっくり仲良くなっていきたい",
  ]) {
    await page.getByLabel(label).check();
  }
  await page.getByRole("button", { name: "結果を見る" }).click();
  await expect(page.locator("#kataomoi-check-result")).toContainText("相手の意思を尊重して");
  await expect(page.getByText("あなたの価値は、相手の答えでは決まりません。")).toBeVisible();
  expect(api).toEqual([]);
});
