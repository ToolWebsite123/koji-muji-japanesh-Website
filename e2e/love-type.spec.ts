import { expect, test } from "@playwright/test";

// 恋愛タイプ診断: 12 questions, back button, one of 8 types, kept on the device, share image, no requests
test("恋愛タイプ診断: answer 12 questions, see a type, reload keeps it, retake", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("koikoto:consent:v1", "declined"));
  const api: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) api.push(r.url());
  });
  await page.goto("/love-type");
  // SEO doc content (2026-12-20): meta, sections, JSON-LD @graph, llms.txt
  await expect(page).toHaveTitle("恋愛タイプ診断｜12問でわかる8つの恋愛タイプ（無料）｜恋ことみくじ");
  await expect(page.getByRole("heading", { level: 1, name: "恋愛タイプ診断 12問でわかる、あなたの恋のかたち" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "結果の8つの恋愛タイプ" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "中学生・高校生の恋愛診断" })).toBeVisible();
  const ld = await page.evaluate(() => {
    const el = document.querySelector('script[type="application/ld+json"]');
    return el ? JSON.parse(el.textContent ?? "{}") : null;
  });
  expect(ld["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual([
    "WebApplication",
    "BreadcrumbList",
    "HowTo",
    "ItemList",
    "FAQPage",
  ]);
  expect(ld["@graph"][3].itemListElement).toHaveLength(8);
  expect(ld["@graph"][4].mainEntity).toHaveLength(8);
  const llms = await page.request.get("/llms.txt");
  expect(await llms.text()).toContain("[恋愛タイプ診断](https://www.koimikujido-omikujido.com/love-type)");

  const quiz = page.getByRole("region", { name: "気になる人ができたら？" });
  // question is a <p aria-live="polite">, not a heading (Group A item 2)
  const q = page.locator("#q-text");
  await expect(q).toHaveJSProperty("tagName", "P");
  await expect(q).toHaveAttribute("aria-live", "polite");
  await expect(page.getByRole("heading", { name: "気になる人ができたら？" })).toHaveCount(0);
  await expect(quiz.getByText("質問 1 / 12")).toBeVisible();
  await quiz.getByRole("button", { name: "自分から話しかけてみる" }).click();
  await expect(page.getByText("質問 2 / 12")).toBeVisible();
  await page.getByRole("button", { name: "前の質問にもどる" }).click();
  await expect(page.getByText("質問 1 / 12")).toBeVisible();
  // all first answers → ひだまりことり
  for (let i = 0; i < 12; i++) {
    await expect(page.getByText(`質問 ${i + 1} / 12`)).toBeVisible();
    await page.locator('section[aria-labelledby="q-text"] button').first().click();
  }
  await expect(page.locator("#type-name")).toHaveText("ひだまりことり");
  // Result type name is a <p>, not a heading (same look, cleaner outline)
  await expect(page.locator("p#type-name")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "ひだまりことり" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "相性のいいタイプ" })).toContainText("こもれびことり");

  await page.reload();
  await expect(page.locator("#type-name")).toHaveText("ひだまりことり");
  await page.getByRole("button", { name: "シェア用の画像を作る" }).click();
  const img = page.getByRole("dialog").getByRole("img");
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1920]);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "もう一度診断する" }).click();
  await expect(page.getByText("質問 1 / 12")).toBeVisible();
  expect(api).toEqual([]);
});
