import { expect, test } from "@playwright/test";
import { SITE_URL } from "../lib/site-url";

// /kotoba: one public page per fortune message, filters, sitemap; personal results stay noindex
test.describe("恋みくじの言葉", () => {
  test("index filters by level and love situation, then opens a message page", async ({ page }) => {
    await page.goto("/kotoba");
    await expect(page.getByRole("heading", { level: 1, name: "恋みくじの言葉" })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/kotoba`);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    // visible breadcrumb on the list itself (Group A item 5)
    const crumbs = page.getByRole("navigation", { name: "パンくずリスト" });
    await expect(crumbs.getByRole("link", { name: "恋ことみくじ" })).toHaveAttribute("href", "/");
    await expect(crumbs).toContainText("恋みくじの言葉");

    await page.getByRole("region", { name: "運勢でしぼりこむ" }).getByRole("link", { name: "大凶" }).click();
    await expect(page).toHaveURL(/\/kotoba\?kikkyo=daikyo$/);
    await page.getByRole("region", { name: "恋の状況でしぼりこむ" }).getByRole("link", { name: "復縁したい" }).click();
    await expect(page).toHaveURL(/kikkyo=daikyo&status=fukuen/);
    // filtered lists are for visitors only
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const cards = page.locator('ul a[href^="/kotoba/f"]');
    expect(await cards.count()).toBeGreaterThan(0);
    for (const t of await cards.allTextContents()) expect(t).toContain("大凶");

    await cards.first().click();
    await expect(page).toHaveURL(/\/kotoba\/f\d+$/);
    await expect(page.getByRole("heading", { name: "解説" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "次の一歩" })).toBeVisible();
    await expect(page.getByRole("region", { name: "似ている言葉" }).getByRole("link")).toHaveCount(3);
    await expect(page.getByRole("link", { name: "恋みくじをひく" })).toHaveAttribute("href", "/draw");
  });

  test("direct load of a filtered list applies the filter, title and noindex in the browser", async ({ page }) => {
    // /kotoba is one prerendered HTML for every query; the filter is read
    // from the address in the browser, including on a direct load.
    await page.goto("/kotoba?kikkyo=daikyo&status=fukuen");
    await expect(page).toHaveTitle(/大凶・復縁したいの恋みくじの言葉一覧/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/kotoba`);
    const cards = page.locator('ul a[href^="/kotoba/f"]');
    expect(await cards.count()).toBeGreaterThan(0);
    for (const t of await cards.allTextContents()) expect(t).toContain("大凶");
  });

  test("message page: title, description, canonical; unknown id is 404", async ({ page, request }) => {
    await page.goto("/kotoba/f001");
    await expect(page).toHaveTitle(/^「目が合う回数は 偶然だけじゃない 今日は笑顔でいて」｜大吉の恋みくじの言葉｜恋ことみくじ$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/kotoba/f001`);
    // message pages are noindex,follow (KOTOBA_INDEXABLE=false, owner latest 2026-12-21)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
    expect((await page.locator('meta[name="description"]').getAttribute("content"))!.length).toBeGreaterThan(30);
    await expect(page.locator("h1")).toHaveCount(1);
    // BreadcrumbList + Article JSON-LD (existing breadcrumb/title/description, no invented dates)
    for (const id of ["f001", "f200", "f427"]) {
      await page.goto(`/kotoba/${id}`);
      const ld = await page.evaluate(() => {
        const el = document.querySelector('script[type="application/ld+json"]');
        return el ? JSON.parse(el.textContent ?? "{}") : null;
      });
      expect(ld["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual([
        "BreadcrumbList",
        "Article",
        "Organization",
      ]);
      // Group B item 6: author/publisher are @id references; definition once
      expect(ld["@graph"][1].author).toEqual({ "@id": "https://koimikujido.com/#organization" });
      expect(ld["@graph"][1].publisher).toEqual({ "@id": "https://koimikujido.com/#organization" });
      expect(ld["@graph"][2]["@id"]).toBe("https://koimikujido.com/#organization");
      expect(ld["@graph"][0].itemListElement).toHaveLength(4);
      expect(ld["@graph"][0].itemListElement[3].item).toBe(`${SITE_URL}/kotoba/${id}`);
      // Visible breadcrumb matches the JSON-LD; last item is the short
      // message only, not the full page title (Group C item 28)
      const crumbs = page.getByRole("navigation", { name: "パンくずリスト" });
      await expect(crumbs).toContainText(ld["@graph"][0].itemListElement[3].name);
      expect(ld["@graph"][0].itemListElement[3].name).not.toContain("の恋みくじの言葉");
      expect(ld["@graph"][1].url).toBe(`${SITE_URL}/kotoba/${id}`);
      expect(ld["@graph"][1].headline).toContain("の恋みくじの言葉");
      expect(ld["@graph"][1].datePublished).toBeUndefined();
      expect(ld["@graph"][1].dateModified).toBeUndefined();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
    }
    expect((await request.get("/kotoba/f9999")).status()).toBe(404);
  });

  test("?page=N has a self-referencing canonical; ?q= is noindex,follow", async ({ page }) => {
    await page.goto("/kotoba?page=2");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/kotoba?page=2`);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await page.goto("/kotoba?q=偶然");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex, follow/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/kotoba`);
    // status-only and kikkyo-only filters are noindex,follow too
    for (const q of ["status=kataomoi", "kikkyo=daikichi"]) {
      await page.goto(`/kotoba?${q}`);
      await expect(page.locator('meta[name="robots"]'), q).toHaveAttribute("content", /noindex, follow/);
      await expect(page.locator('link[rel="canonical"]'), q).toHaveAttribute("href", `${SITE_URL}/kotoba`);
    }
  });

  test("sitemap lists the kotoba index but no message pages (KOTOBA_INDEXABLE=false), never a personal result", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain(`<loc>${SITE_URL}/kotoba</loc>`);
    expect(xml).not.toContain(`<loc>${SITE_URL}/kotoba/f001</loc>`);
    expect(xml).not.toContain(`<loc>${SITE_URL}/kotoba/f427</loc>`);
    expect((xml.match(/\/kotoba\/f\d+<\/loc>/g) ?? []).length).toBe(0);
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toContain("koimikujido.com/kotoba)");
    expect(llms).not.toContain("koimikujido.com/kotoba/f");
    // lastmod on every URL, real content dates (audit issue 7)
    const urlCount = (xml.match(/<url>/g) ?? []).length;
    const lastmods = [...xml.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)].map((m) => m[1]);
    expect(lastmods).toHaveLength(urlCount);
    for (const d of lastmods) expect(d <= new Date().toISOString().slice(0, 10)).toBe(true);
    expect(xml).toContain(`<loc>${SITE_URL}/contact</loc>\n    <lastmod>2026-12-10</lastmod>`);
    expect(xml).not.toContain(`${SITE_URL}/result`);
    expect(xml).not.toContain(`${SITE_URL}/draw`);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});
