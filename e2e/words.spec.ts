import { expect, test } from "@playwright/test";

// Step 9: 恋の言葉辞典 + 2026-12-20 SEO content (恋愛用語)
test("恋愛用語: list, search (kana-insensitive), category filter, anchor, links, SEO content", async ({ page }) => {
  await page.goto("/words");
  await expect(page).toHaveTitle("恋愛用語｜胸キュン・脈あり・既読スルー37語の意味｜恋ことみくじ");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("恋愛用語");
  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "tsukaikata",
    "ichiran",
    "kimochi",
    "jokyo",
    "renraku",
    "omikuji-words",
    "toha",
    "chigai",
    "kimetsuke",
    "gakko",
    "hoka",
    "faq",
  ]);
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const graph = JSON.parse(jsonLd!)["@graph"];
  expect(graph.map((n: { "@type": string }) => n["@type"])).toEqual([
    "WebPage",
    "BreadcrumbList",
    "DefinedTermSet",
    "FAQPage",
  ]);
  expect(graph[2].hasDefinedTerm).toHaveLength(37);
  expect(graph[3].mainEntity).toHaveLength(8);
  await expect(page.locator("section:has(> h2#faq) details")).toHaveCount(8);
  const llms = await page.request.get("/llms.txt");
  expect(await llms.text()).toContain("[恋愛用語（恋の言葉辞典）](https://www.koimikujido-omikujido.com/words)");

  await page.waitForFunction(() => Object.keys(document.querySelector("#words-q")!).some((k) => k.startsWith("__react")));
  const list = page.locator('dl[aria-label="言葉の一覧"] dd').filter({ hasText: /^ヒント/ });
  const total = await list.count();
  expect(total).toBe(37);

  await page.getByLabel("言葉をさがす").fill("キドク");
  await expect(page.locator("#kidoku-through")).toBeVisible();
  await expect(page.locator("#taian")).toHaveCount(0);
  await page.getByLabel("言葉をさがす").fill("zzzz");
  await expect(page.getByText("見つかりませんでした。")).toBeVisible();
  await page.getByLabel("言葉をさがす").fill("");

  await page.getByRole("button", { name: "おみくじ・暦" }).click();
  await expect(page.locator("#taian")).toBeVisible();
  await expect(page.locator("#kataomoi")).toHaveCount(0);
  await page.locator("#taian").getByRole("link", { name: "次の大安を見る" }).click();
  await expect(page).toHaveURL(/\/calendar$/);

  // No duplicate ids: id="omikuji" is only the おみくじ word card
  await page.goto("/words");
  await expect(page.locator("#omikuji")).toHaveCount(1);
  await expect(page.locator("#omikuji")).toContainText("神社やお寺で引く");
  const dupIds = await page.evaluate(() => {
    const seen = new Set<string>();
    const dups: string[] = [];
    for (const el of document.querySelectorAll("[id]")) {
      if (seen.has(el.id)) dups.push(el.id);
      seen.add(el.id);
    }
    return dups;
  });
  expect(dupIds).toEqual([]);

  await page.goto("/words#myakuari");
  await expect(page.locator("#myakuari").getByRole("link", { name: "脈ありサインチェック" })).toHaveAttribute("href", "/signs");
});
