import { expect, test } from "@playwright/test";
import { TAROT_CARDS } from "../lib/tarot";

// PHASE 2 (2026-12-21): /tarot 恋愛タロット
test("恋愛タロット: title, one H1, H2 ids, 1枚/3枚 draw flows, 22 cards, FAQ = JSON-LD, sitemap/llms/tools/menu links", async ({
  page,
  request,
}) => {
  await page.goto("/tarot");
  await expect(page).toHaveTitle("恋愛タロット｜片思いと相手の気持ちを1枚・3枚で引く無料タロット｜恋ことみくじ");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("恋愛タロット");
  await expect(page.getByText("短い答え")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/tarot$/);

  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "how-to-draw",
    "one-card",
    "three-card",
    "kataomoi-tarot",
    "partner-feelings",
    "reversed-cards",
    "card-meanings",
    "reading-tips",
    "enjoy-safely",
    "faq",
  ]);

  // One-card draw: result card with meaning + small action
  await page.waitForFunction(() => Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")));
  await page.getByRole("button", { name: "カードを引く" }).click();
  await expect(page.getByText("今日の恋のカード", { exact: true })).toBeVisible();
  await expect(page.getByText("今日の小さな一歩：").first()).toBeVisible();
  await expect(page.locator("article svg[role='img']").first()).toBeVisible();

  // Three-card spread: three positions, three distinct result cards
  await page.getByRole("button", { name: "3枚引き（相手の気持ち）" }).click();
  await page.getByRole("button", { name: "カードを引く" }).click();
  for (const label of ["相手の今日の気分", "あなたへの見え方", "あなたの次の一歩"]) {
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }

  // All 22 cards listed with upright + reversed meanings from lib/tarot.ts
  const cardSection = page.locator("section:has(> h2#card-meanings) article");
  await expect(cardSection).toHaveCount(22);
  for (const card of TAROT_CARDS) {
    const el = page.locator(`#card-${card.id}`);
    await expect(el).toContainText(card.name);
    await expect(el).toContainText(card.upright);
    await expect(el).toContainText(card.reversed);
  }

  // JSON-LD: BreadcrumbList + WebApplication + FAQPage + Organization once, FAQ identical to visible
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const graph = JSON.parse(jsonLd!)["@graph"];
  expect(graph.map((n: { "@type": string }) => n["@type"])).toEqual([
    "BreadcrumbList",
    "WebApplication",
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

  // Internal links: kataomoi, signs, home
  for (const href of ["/kataomoi", "/signs", "/"]) {
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
  }

  // Reachable: sitemap, llms.txt, /tools card, phone menu
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/tarot");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("[恋愛タロット（片思い・相手の気持ち）](https://www.koimikujido-omikujido.com/tarot):");
  await page.goto("/tools");
  await expect(page.locator('main a[href="/tarot"]')).toHaveCount(1);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.waitForFunction(() => Object.keys(document.querySelector("summary")!).some((k) => k.startsWith("__react")));
  await page.getByRole("banner").getByText("メニュー", { exact: true }).click();
  const menu = page.getByRole("navigation", { name: "すべてのメニュー" });
  await menu.getByRole("link", { name: "恋愛タロット", exact: true }).click();
  await expect(page).toHaveURL(/\/tarot$/);
});
