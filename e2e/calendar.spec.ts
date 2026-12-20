import { expect, test } from "@playwright/test";

// Owner doc content (2026-12-20): meta, dynamic 大安 table/countdown, JSON-LD
test("大安カレンダー: owner content, dynamic table, JSON-LD @graph", async ({ page }) => {
  await page.goto("/calendar");
  await expect(page).toHaveTitle("大安カレンダー｜今日の六曜と次の大安・六曜の意味｜恋ことみくじ");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("大安カレンダー");
  await expect(page.getByText(/次の大安まで あと\d+日|今日は大安です/).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "大安カレンダー：今月と来月の大安" })).toBeVisible();
  // Dynamic table: two month rows, each listing 大安 days with weekdays
  const rows = page.locator("#korekara + div table tbody tr, section:has(#korekara) table tbody tr");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText(/年\d+月/);
  await expect(rows.first()).toContainText(/\d+日（[日月火水木金土]）/);
  await expect(page.getByRole("heading", { name: "六曜の意味と吉の時間帯" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "よくある質問" })).toBeVisible();

  const ld = await page.evaluate(() => {
    const el = document.querySelector('script[type="application/ld+json"]');
    return el ? JSON.parse(el.textContent ?? "{}") : null;
  });
  expect(ld["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual([
    "WebPage",
    "BreadcrumbList",
    "DefinedTermSet",
    "FAQPage",
  ]);
  expect(ld["@graph"][0].dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(ld["@graph"][3].mainEntity).toHaveLength(7);
});
