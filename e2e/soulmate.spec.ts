import { expect, test } from "@playwright/test";

// ソウルメイト診断: checks input, playful score with a clear "for fun" note, kept only on the device
test("ソウルメイト診断: errors, score, same result again, inputs stay on the device and can be erased", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("koikoto:consent:v1", "declined"));
  const api: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) api.push(r.url());
  });
  await page.goto("/soulmate");
  await expect(page).toHaveTitle("運命の人占い｜ニックネームと誕生日でソウルメイト診断｜恋ことみくじ");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("運命の人占い");
  await expect(page.getByText("遊びの目安", { exact: false }).first()).toBeVisible();
  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "yarikata",
    "kekka",
    "genso",
    "kumiawase",
    "toha",
    "ataru",
    "sign",
    "tanjoubi",
    "kataomoi",
    "chugakusei",
    "deai",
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
  expect(graph[3].itemListElement).toHaveLength(5);
  expect(graph[4].mainEntity).toHaveLength(9);
  await expect(page.locator("section:has(> h2#faq) details")).toHaveCount(9);
  const llms = await page.request.get("/llms.txt");
  expect(await llms.text()).toContain("[運命の人占い（ソウルメイト診断）](https://www.koimikujido-omikujido.com/soulmate)");

  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();
  await expect(page.getByText("ニックネームを入力してください。")).toHaveCount(2);

  const a = page.getByRole("group", { name: "あなた" });
  const b = page.getByRole("group", { name: "気になる人" });
  await a.getByLabel("ニックネーム").fill("ゆい");
  await a.getByLabel("誕生月").selectOption("4");
  await a.getByLabel("誕生日").selectOption("12");
  await b.getByLabel("ニックネーム").fill("そら");
  await b.getByLabel("誕生月").selectOption("2");
  await b.getByLabel("誕生日").selectOption("30");
  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();
  await expect(page.getByText("その日付はありません。")).toBeVisible();
  await b.getByLabel("誕生日").selectOption("14");
  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();

  const ring = page.getByRole("img", { name: /ソウルメイト度 \d+%/ });
  await expect(ring).toBeVisible();
  const label = await ring.getAttribute("aria-label");
  const score = Number(label!.match(/(\d+)%/)![1]);
  expect(score).toBeGreaterThanOrEqual(60);
  expect(score).toBeLessThanOrEqual(99);
  await expect(page.getByText("この診断は遊びです", { exact: false })).toBeVisible();

  // inputs are remembered on this device; the same pair gives the same score
  await page.reload();
  await expect(page.getByRole("group", { name: "あなた" }).getByLabel("ニックネーム")).toHaveValue("ゆい");
  await page.getByRole("button", { name: "ソウルメイト度をみる" }).click();
  await expect(page.getByRole("img", { name: label! })).toBeVisible();

  await page.getByRole("button", { name: "入力を消す" }).click();
  await expect(page.getByRole("group", { name: "あなた" }).getByLabel("ニックネーム")).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("koikoto:soulmate:v1"))).toBeNull();
  expect(api).toEqual([]);
});

test("Phase 5: 出会いのきっかけ section gives tips without predicting a person", async ({ page }) => {
  await page.goto("/soulmate#deai");
  await expect(page.getByRole("heading", { name: "出会いのきっかけを増やす小さな工夫" })).toBeVisible();
  const section = page.locator("section:has(> h2#deai)");
  await expect(section).toContainText("名前や顔、出会う日を言い当てることはできません");
  await expect(section).toContainText("SNSで知らない人とふたりで会う約束はしないでください");
});
