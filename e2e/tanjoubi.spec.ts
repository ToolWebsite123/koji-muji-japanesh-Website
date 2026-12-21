import { expect, test } from "@playwright/test";
import { STAR_SIGNS } from "../lib/tanjoubi";

// PHASE 3 (2026-12-21): /tanjoubi 誕生日占い
test("誕生日占い: title, one H1, H2 ids, deterministic result, impossible date, 12 signs, FAQ = JSON-LD, links", async ({
  page,
  request,
}) => {
  await page.goto("/tanjoubi");
  await expect(page).toHaveTitle("誕生日占い｜星座で見る恋愛の傾向と相性（無料・登録なし）｜恋ことみくじ");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByText("短い答え")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/tanjoubi$/);

  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "how-to-use",
    "love-tendency",
    "sign-meanings",
    "elements",
    "compatibility",
    "birthday-boundary",
    "enjoy-safely",
    "faq",
  ]);

  await page.waitForFunction(() =>
    Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")),
  );

  // Impossible date is rejected in Japanese
  await page.getByLabel("誕生日の月").selectOption("2");
  await page.getByLabel("誕生日の日").selectOption("31");
  await page.getByRole("button", { name: "恋の傾向を見る" }).click();
  await expect(page.getByText("その日付はありません。月と日を確かめてください。")).toBeVisible();

  // Deterministic: 8/10 is always Leo, twice in a row
  await page.getByLabel("誕生日の月").selectOption("8");
  await page.getByLabel("誕生日の日").selectOption("10");
  await page.getByRole("button", { name: "恋の傾向を見る" }).click();
  await expect(page.getByText("あなたの星座", { exact: true })).toBeVisible();
  await expect(page.locator("article").first()).toContainText("獅子座");
  await page.getByRole("button", { name: "恋の傾向を見る" }).click();
  await expect(page.locator("article").first()).toContainText("獅子座");

  // All 12 signs listed, compatibility table present
  for (const sign of STAR_SIGNS) {
    await expect(page.locator(`#sign-${sign.id}`)).toContainText(sign.name);
  }
  await expect(page.locator("table tbody tr")).toHaveCount(12);

  // FAQ JSON-LD matches visible FAQ
  const faqLd = await page.evaluate(() => {
    const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
    for (const s of scripts) {
      const data = JSON.parse(s.textContent ?? "{}");
      const graph = data["@graph"] ?? [data];
      const faq = graph.find((g: { "@type": string }) => g["@type"] === "FAQPage");
      if (faq) return faq.mainEntity.map((q: { name: string }) => q.name);
    }
    return [];
  });
  expect(faqLd).toHaveLength(8);
  for (const q of faqLd) {
    await expect(page.getByText(q, { exact: false }).first()).toBeVisible();
  }

  // Wiring: sitemap, llms.txt, tools hub, menu, aisho link
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/tanjoubi");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("/tanjoubi");
  await expect(page.getByRole("link", { name: "ふたり相性みくじ" })).toBeVisible();
});
