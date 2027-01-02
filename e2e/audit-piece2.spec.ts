import { expect, test } from "@playwright/test";

// Audit piece 2 (2027-01-01): H1 JSON-LD on seiza + the 4 aisho methods,
// H8 llms.txt complete with sections + board gate, H9 one sitemap +
// /kotoba?q= robots rule, Medium aisho methods section + seiza 1位 in
// the first HTML.

const TOOL_PAGES = ["/seiza", "/aisho/gogyo", "/aisho/seimei", "/aisho/kyusei", "/aisho/suuhi"];

test("H1: seiza + aisho methods carry Breadcrumb/WebApplication/FAQPage JSON-LD, FAQ text = visible", async ({ page }) => {
  for (const path of TOOL_PAGES) {
    await page.goto(path);
    const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(scripts.length, path).toBeGreaterThan(0);
    const graphs = scripts.map((s) => JSON.parse(s));
    const graph = graphs.flatMap((g) => g["@graph"] ?? [g]);
    const types = graph.map((n: { "@type": string }) => n["@type"]);
    for (const t of ["BreadcrumbList", "WebApplication", "FAQPage", "Organization"]) {
      expect(types, `${path} ${t}`).toContain(t);
    }
    expect(types.filter((t: string) => t === "Organization"), path).toHaveLength(1);
    const app = graph.find((n: { "@type": string }) => n["@type"] === "WebApplication");
    expect(app.url, path).toBe(`https://www.koimikujido-omikujido.com${path}`);
    expect(app.dateModified, path).toBe("2027-01-01");
    expect(app.offers, path).toEqual({ "@type": "Offer", price: "0", priceCurrency: "JPY" });
    // FAQ schema text is exactly the visible FAQ text
    const faq = graph.find((n: { "@type": string }) => n["@type"] === "FAQPage");
    expect(faq.mainEntity.length, path).toBe(4);
    for (const item of faq.mainEntity) {
      await expect(page.locator("summary", { hasText: item.name }).first(), `${path} ${item.name}`).toBeVisible();
      // textContent, not innerText: FAQ answers sit in closed <details>
      const body = (await page.locator("body").textContent()) ?? "";
      expect(body, `${path} answer`).toContain(item.acceptedAnswer.text);
    }
    // Visible 最終更新日 matches dateModified
    await expect(page.getByText("最終更新日：2027年1月1日"), path).toBeVisible();
  }
});

test("Medium: seiza today's 1位 is in the first HTML (no JavaScript needed)", async ({ request }) => {
  const html = await (await request.get("/seiza")).text();
  expect(html).toMatch(/の恋愛運1位は/);
  expect(html).toMatch(/1位/);
  expect(html).toContain("恋愛運ランキング");
  // The full ranking is server-rendered too, not client-only
  // Rank cards render {rank}位 as separate text nodes (<!-- --> between)
  for (const rank of [1, 6, 12]) expect(html, `${rank}位`).toMatch(new RegExp(`${rank}(<!-- -->)?位`));
});

test("Medium: /aisho links the 4 methods in a section", async ({ page }) => {
  await page.goto("/aisho");
  const section = page.locator("section[aria-labelledby='hoka-no-mikata']");
  await expect(section).toBeVisible();
  for (const [href, name] of [
    ["/aisho/gogyo", "五行相性"],
    ["/aisho/seimei", "姓名相性"],
    ["/aisho/kyusei", "九星気学相性"],
    ["/aisho/suuhi", "数秘術相性"],
  ] as const) {
    await expect(section.locator(`a[href="${href}"]`), href).toHaveText(name);
  }
});

test("H8: llms.txt has sections, /guide and all 6 column articles", async ({ request }) => {
  const res = await request.get("/llms.txt");
  expect(res.status()).toBe(200);
  const body = await res.text();
  for (const section of ["## 恋みくじ・占い・診断", "## 相性診断", "## 読みもの・ガイド", "## みんなの場所", "## サイト情報"]) {
    expect(body, section).toContain(section);
  }
  expect(body).toContain("](https://www.koimikujido-omikujido.com/guide):");
  for (const slug of ["valentine-kokuhaku", "white-day-okaeshi", "tanabata-negai", "natsu-matsuri-kokuhaku", "sotsugyo-kokuhaku", "kekka-no-mikata"]) {
    expect(body, slug).toContain(`](https://www.koimikujido-omikujido.com/column/${slug}):`);
  }
});

test("H9: one sitemap only, robots blocks /kotoba?q= variants", async ({ request }) => {
  const main = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/guide", "/column/valentine-kokuhaku", "/seiza", "/aisho/gogyo", "/kotoba/f001", "/kotoba/f427"]) {
    expect(main, path).toContain(`<loc>https://www.koimikujido-omikujido.com${path}</loc>`);
  }
  expect(main).toContain("/love-type/aisho/");
  for (const file of ["/sitemap-pages.xml", "/sitemap-kotoba.xml", "/sitemap-love-type.xml"]) {
    const res = await request.get(file);
    expect(res.status(), file).toBe(404);
  }
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /kotoba?*q=");
  expect(robots).toContain("Sitemap: https://www.koimikujido-omikujido.com/sitemap.xml");
  expect(robots).not.toContain("sitemap-pages");
});
