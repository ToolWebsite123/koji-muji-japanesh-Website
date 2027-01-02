import { expect, test } from "@playwright/test";

// 季節の恋みくじ: special design in season (sakura/tanabata/halloween/christmas/valentine JST), "coming soon" otherwise
test("季節の恋みくじ: coming soon outside the season, one message per day inside", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("koikoto:consent:v1", "declined"));
  const apiCalls: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) apiCalls.push(r.url());
  });
  await page.goto("/season");
  // Static meta is neutral (never stale in cache); the browser adjusts the
  // title/H1 to the active or next season after mount (Group C item 20)
  await expect(page).toHaveTitle(/^(クリスマス|バレンタイン|さくら|七夕|ハロウィン)占い｜季節の恋みくじ｜恋ことみくじ$/);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/(クリスマス|バレンタイン|さくら|七夕|ハロウィン)占い/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("季節の恋みくじは5つの期間だけ引けます");
  const contentIds = [
    "yarikata",
    "kikan",
    "kekka",
    "tanoshimi",
    "kikan-gai",
    "toha",
    "ataru",
    "hikinaoshi",
    "kataomoi",
    "chugakusei",
    "hoka",
    "faq",
  ];
  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids.filter((id) => contentIds.includes(id))).toEqual(contentIds);
  // Every h2 has an id (the season card heading is #current-season in season)
  expect(h2Ids.every((id) => id.length > 0)).toBe(true);
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const graph = JSON.parse(jsonLd!)["@graph"];
  expect(graph.map((n: { "@type": string }) => n["@type"])).toEqual([
    "WebApplication",
    "BreadcrumbList",
    "HowTo",
    "ItemList",
    "FAQPage",
  ]);
  expect(graph[3].itemListElement).toHaveLength(5);
  expect(graph[4].mainEntity).toHaveLength(8);
  await expect(page.locator("section:has(> h2#faq) details")).toHaveCount(8);
  const kikan = page.locator("section:has(> h2#kikan)");
  await expect(kikan).toContainText("2月1日〜2月14日");
  await expect(kikan).toContainText("3月20日〜4月10日");
  await expect(kikan).toContainText("7月1日〜7月7日");
  await expect(kikan).toContainText("10月25日〜10月31日");
  await expect(kikan).toContainText("12月20日〜12月25日");
  await expect(kikan).toContainText("50通");
  const llms = await page.request.get("/llms.txt");
  expect(await llms.text()).toContain("[季節の恋みくじ](https://www.koimikujido-omikujido.com/season)");
  const soon = page.getByRole("heading", { name: "ただいま準備中です" });
  // The static HTML is a neutral loading note; wait for the real season state
  await expect
    .poll(async () => (await soon.isVisible()) || (await page.getByRole("button", { name: /恋みくじをひく/ }).isVisible()))
    .toBe(true);
  if (await soon.isVisible()) {
    const section = page.getByRole("region", { name: "ただいま準備中です" });
    await expect(section).toContainText(/次は(さくら|七夕|ハロウィン|クリスマス|バレンタイン)恋みくじ/);
    await expect(section).toContainText(/あと\d+日/);
    await expect(section.locator(".season-sakura")).toContainText("3月20日〜4月10日");
    await expect(section.locator(".season-tanabata")).toContainText("7月1日〜7月7日");
    await expect(section.locator(".season-halloween")).toContainText("10月25日〜10月31日");
    await expect(section.locator(".season-christmas")).toContainText("12月20日〜12月25日");
    await expect(section.locator(".season-valentine")).toContainText("2月1日〜2月14日");
    await expect(page.getByRole("button", { name: /恋みくじをひく/ })).toHaveCount(0);
  } else {
    await page.getByRole("button", { name: /(さくら|七夕|ハロウィン|クリスマス|バレンタイン)恋みくじをひく/ }).click();
    const level = await page.locator("#season-level").textContent();
    await page.reload();
    await expect(page.locator("#season-level")).toHaveText(level!);
  }
  expect(apiCalls).toEqual([]);
});
