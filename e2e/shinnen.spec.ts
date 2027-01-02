import { expect, test } from "@playwright/test";

// 新年恋みくじ: one per year per device, 12 months, New Year share image, nothing sent to the server
test("新年恋みくじ: draw once, same result after reload, 12 months, share image", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("koikoto:consent:v1", "declined"));
  const apiCalls: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) apiCalls.push(r.url());
  });
  await page.goto("/shinnen");
  // December already draws next year's fortune (lib/shinnen.ts shinnenYear, JST)
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const year = jst.getUTCMonth() === 11 ? jst.getUTCFullYear() + 1 : jst.getUTCFullYear();
  await expect(page).toHaveTitle(`新年のおみくじ｜${year}年の恋愛運を占う新年恋みくじ｜恋ことみくじ`);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("新年のおみくじ");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(`${year}年の恋愛運を占う新年恋みくじ`);
  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "yarikata",
    "kekka",
    "koyomi",
    "itsu",
    "toha",
    "ataru",
    "hikinaoshi",
    "kataomoi",
    "hozon",
    "chugakusei",
    "hoka",
    "faq",
  ]);
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const graph = JSON.parse(jsonLd!)["@graph"];
  expect(graph.map((n: { "@type": string }) => n["@type"])).toEqual([
    "WebApplication",
    "BreadcrumbList",
    "HowTo",
    "ItemList",
    "FAQPage",
  ]);
  expect(graph[3].itemListElement).toHaveLength(7);
  expect(graph[4].mainEntity).toHaveLength(8);
  await expect(page.locator("section:has(> h2#faq) details")).toHaveCount(8);
  const llms = await page.request.get("/llms.txt");
  expect(await llms.text()).toContain("[新年のおみくじ（新年恋みくじ）](https://www.koimikujido-omikujido.com/shinnen)");
  await page.getByRole("button", { name: "新年恋みくじをひく" }).click();

  const months = page.getByRole("region", { name: /12か月の恋ごよみ/ }).getByRole("listitem");
  await expect(months).toHaveCount(12);
  await expect(page.getByText("追い風", { exact: false }).first()).toBeVisible();
  const level = await page.locator("#shinnen-level").textContent();
  const first = await months.first().textContent();

  await page.reload();
  await expect(page.getByRole("button", { name: "新年恋みくじをひく" })).toHaveCount(0);
  await expect(page.locator("#shinnen-level")).toHaveText(level!);
  await expect(months.first()).toHaveText(first!);

  await page.getByRole("button", { name: "シェア用の画像を作る" }).click();
  const img = page.getByRole("dialog").getByRole("img");
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1920]);
  expect(apiCalls).toEqual([]);
});

test("新年恋みくじ with reduced motion shows the result at once", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/shinnen");
  await page.getByRole("button", { name: "新年恋みくじをひく" }).click();
  await expect(page.locator("#shinnen-level")).toBeVisible({ timeout: 500 });
  await ctx.close();
});
