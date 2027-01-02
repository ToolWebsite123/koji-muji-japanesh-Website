import { expect, test } from "@playwright/test";
import { KIKKYO_ODDS } from "../lib/draw";
import { KIKKYO_LABEL, KIKKYO_ORDER } from "../lib/kikkyo";

// PHASE 1 (2026-12-21): /omikuji-junban おみくじ順番 guide
test("おみくじ順番: title, one H1, H2 ids, tables, odds from constants, FAQ = JSON-LD, sitemap/llms/tools/menu links", async ({
  page,
  request,
}) => {
  await page.goto("/omikuji-junban");
  await expect(page).toHaveTitle("おみくじ順番｜大吉・吉・中吉・小吉・末吉の意味と読み方｜恋ことみくじ");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("おみくじ順番");
  await expect(page.getByText("短い答え")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/omikuji-junban$/);

  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "common-order",
    "no-official-order",
    "meanings",
    "confusing-pairs",
    "bad-result",
    "tie-or-keep",
    "draw-again",
    "reading-slip",
    "our-levels",
    "faq",
  ]);

  // Both order patterns + confused pairs + slip sections are on the page
  await expect(page.getByText("大吉 → 吉 → 中吉 → 小吉 → 末吉 → 凶").first()).toBeVisible();
  await expect(page.getByText("大吉 → 中吉 → 小吉 → 吉 → 末吉 → 凶").first()).toBeVisible();
  for (const word of ["半吉", "末小吉", "平", "待ち人（待人）", "結び所"]) {
    await expect(page.locator("main").getByText(word).first()).toBeVisible();
  }
  await expect(page.locator("section:has(> h2#reading-slip) th", { hasText: /^恋愛$/ })).toBeVisible();

  // Our probabilities render from lib/draw.ts constants, best first
  const oddsRows = page.locator("section:has(> h2#our-levels) tbody tr");
  await expect(oddsRows).toHaveCount(KIKKYO_ORDER.length);
  for (const [i, level] of KIKKYO_ORDER.entries()) {
    await expect(oddsRows.nth(i)).toContainText(KIKKYO_LABEL[level]);
    if (level !== "daidaikichi") {
      await expect(oddsRows.nth(i)).toContainText(`${KIKKYO_ODDS.normal[level]}%`);
      await expect(oddsRows.nth(i)).toContainText(`${KIKKYO_ODDS.taian[level]}%`);
    }
  }

  // JSON-LD: BreadcrumbList + Article + FAQPage + Organization once, FAQ identical to visible
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const graph = JSON.parse(jsonLd!)["@graph"];
  expect(graph.map((n: { "@type": string }) => n["@type"])).toEqual([
    "BreadcrumbList",
    "Article",
    "FAQPage",
    "Organization",
  ]);
  expect(graph[1].author).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
  expect(graph[1].publisher).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
  expect(graph[3]["@id"]).toBe("https://www.koimikujido-omikujido.com/#organization");
  expect(graph[1].dateModified).toBe("2026-12-21");
  const visibleFaq = await page.locator("section:has(> h2#faq) details").evaluateAll((els) =>
    els.map((el) => ({
      q: el.querySelector("summary span")?.textContent?.replace(/^Q\. /, ""),
      a: el.querySelector("p")?.textContent,
    })),
  );
  expect(visibleFaq).toHaveLength(8);
  expect(graph[2].mainEntity.map((n: { name: string }) => n.name)).toEqual(visibleFaq.map((f) => f.q));
  expect(
    graph[2].mainEntity.map((n: { acceptedAnswer: { text: string } }) => n.acceptedAnswer.text),
  ).toEqual(visibleFaq.map((f) => f.a));
  await expect(page.getByText("最終更新日：2026年12月21日")).toBeVisible();

  // Internal links: home, calendar, words
  for (const href of ["/", "/calendar", "/words"]) {
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
  }

  // Reachable: sitemap, llms.txt, /tools card, phone menu
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/omikuji-junban");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("[おみくじ順番（大吉・吉・中吉・小吉・末吉の意味）](https://www.koimikujido-omikujido.com/omikuji-junban):");
  await page.goto("/tools");
  await expect(page.locator('main a[href="/omikuji-junban"]')).toHaveCount(1);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.waitForFunction(() => Object.keys(document.querySelector("summary")!).some((k) => k.startsWith("__react")));
  await page.getByRole("banner").getByText("メニュー", { exact: true }).click();
  const menu = page.getByRole("navigation", { name: "すべてのメニュー" });
  await menu.getByRole("link", { name: "おみくじ順番", exact: true }).click();
  await expect(page).toHaveURL(/\/omikuji-junban$/);
});
