import { expect, test, type Page } from "@playwright/test";
import { LOVE_TYPE_PAIRS, pairHref, pairSlug } from "../lib/love-type-pairs";

// PHASE 6 (2026-12-21): /signs/line, /signs/shokuba, /love-type/aisho hub
// + 36 pair pages.

async function expectFaqMatchesJsonLd(page: Page, faqCount: number) {
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const graph = JSON.parse(jsonLd!)["@graph"];
  const types = graph.map((n: { "@type": string }) => n["@type"]);
  expect(types).toContain("BreadcrumbList");
  expect(types).toContain("WebApplication");
  expect(types).toContain("FAQPage");
  const faqNode = graph.find((n: { "@type": string }) => n["@type"] === "FAQPage");
  const webApp = graph.find((n: { "@type": string }) => n["@type"] === "WebApplication");
  expect(webApp.dateModified).toBe("2026-12-21");
  const visibleFaq = await page.locator("section:has(> h2#faq) details").evaluateAll((els) =>
    els.map((el) => ({
      q: el.querySelector("summary span")?.textContent?.replace(/^Q\. /, ""),
      a: el.querySelector("p")?.textContent,
    })),
  );
  expect(visibleFaq).toHaveLength(faqCount);
  expect(faqNode.mainEntity.map((n: { name: string }) => n.name)).toEqual(visibleFaq.map((f) => f.q));
  expect(faqNode.mainEntity.map((n: { acceptedAnswer: { text: string } }) => n.acceptedAnswer.text)).toEqual(
    visibleFaq.map((f) => f.a),
  );
  await expect(page.getByText("最終更新日：2026年12月21日")).toBeVisible();
  await expect(page.getByText("短い答え")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
}

test("脈あり LINEサイン: title, H2 ids, 10-question flow, no requests, FAQ = JSON-LD, links", async ({ page, request }) => {
  await page.goto("/signs/line");
  await expect(page).toHaveTitle("脈あり LINEサイン｜10問のLINE脈ありチェック（無料・登録なし）｜恋ことみくじ");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/signs\/line$/);
  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "how-to-check", "result-stages", "reply-speed", "read-receipts",
    "stamps-and-questions", "who-starts", "not-a-sign", "next-step", "faq",
  ]);
  await expectFaqMatchesJsonLd(page, 7);
  for (const href of ["/signs", "/kataomoi"]) {
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
  }

  await page.waitForFunction(() => Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")));
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await expect(page.getByText("質問 1 / 10")).toBeVisible();
  await page.getByRole("button", { name: "はい" }).click();
  await expect(page.getByText("質問 2 / 10")).toBeVisible();
  await page.getByRole("button", { name: "前の質問にもどる" }).click();
  await expect(page.getByText("質問 1 / 10")).toBeVisible();
  for (let i = 0; i < 10; i++) await page.getByRole("button", { name: i < 9 ? "はい" : "いいえ" }).click();
  await expect(page.getByRole("heading", { name: "LINEの温度は、かなりあたたかそうです" })).toBeVisible();
  expect(requests.filter((u) => !u.includes("/_next/") && !u.includes("/fonts/"))).toEqual([]);
  await page.getByRole("button", { name: "もう一度チェック" }).click();
  await expect(page.getByText("質問 1 / 10")).toBeVisible();

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/signs/line");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("脈あり LINEサイン");
});

test("職場 脈ありサイン: title, H2 ids, safety note, flow, FAQ = JSON-LD, links", async ({ page, request }) => {
  await page.goto("/signs/shokuba");
  await expect(page).toHaveTitle("職場 脈ありサイン｜10問の職場・バイト脈ありチェック（無料）｜恋ことみくじ");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/signs\/shokuba$/);
  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "how-to-check", "result-stages", "work-kindness", "break-time",
    "part-time-and-club", "boundaries", "not-a-sign", "next-step", "faq",
  ]);
  await expect(page.getByText(/断りにくい立場で誘われたら/)).toBeVisible();
  await expect(page.getByText(/信頼できる大人/).first()).toBeVisible();
  await expectFaqMatchesJsonLd(page, 7);
  await expect(page.locator('main a[href="/signs"]').first()).toBeVisible();

  await page.waitForFunction(() => Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")));
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  for (let i = 0; i < 10; i++) await page.getByRole("button", { name: i < 4 ? "はい" : "いいえ" }).click();
  await expect(page.getByRole("heading", { name: "今は、仕事仲間として知り合う時期です" })).toBeVisible();
  expect(requests.filter((u) => !u.includes("/_next/") && !u.includes("/fonts/"))).toEqual([]);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/signs/shokuba");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("職場 脈ありサイン");
});

test("恋愛タイプ相性 hub + 36 pair pages: titles, H2 ids, FAQ = JSON-LD, sitemap/llms, no 相性占い targeting", async ({
  page,
  request,
}) => {
  await page.goto("/love-type/aisho");
  await expect(page).toHaveTitle("恋愛タイプ相性｜8タイプ全36ペアの相性一覧（無料）｜恋ことみくじ");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/love-type\/aisho$/);
  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "how-to-use", "pair-list", "same-type", "different-types",
    "read-results", "with-aisho", "enjoy-safely", "faq",
  ]);
  await expectFaqMatchesJsonLd(page, 7);
  for (const href of ["/love-type", "/aisho"]) {
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
  }
  // every pair linked exactly once from the hub list
  for (const pair of LOVE_TYPE_PAIRS) {
    await expect(page.locator(`main a[href="${pairHref(pair)}"]`)).toHaveCount(1);
  }

  // all 36 pair pages return 200; reversed slug is a 404
  for (const pair of LOVE_TYPE_PAIRS) {
    expect((await request.get(pairHref(pair))).status(), pairSlug(pair)).toBe(200);
  }
  expect((await request.get("/love-type/aisho/komorebi-hidamari")).status()).toBe(404);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/love-type/aisho");
  for (const pair of LOVE_TYPE_PAIRS) expect(sitemap).toContain(pairHref(pair));
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("恋愛タイプ相性（8タイプ全36ペア）");

  // sample pair page in full (same-type and match pair)
  for (const [slug, title] of [
    ["hidamari-komorebi", "ひだまりことり×こもれびことり｜恋愛タイプ相性｜恋ことみくじ"],
    ["oshibana-oshibana", "おしばなことり×おしばなことり｜恋愛タイプ相性｜恋ことみくじ"],
  ] as const) {
    await page.goto(`/love-type/aisho/${slug}`);
    await expect(page).toHaveTitle(title);
    expect(title).not.toContain("相性占い");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/love-type/aisho/${slug}$`));
    const pairH2 = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
    expect(pairH2).toEqual([
      "pair-overview", "two-types", "good-points", "friction-points",
      "communication-tips", "date-ideas", "care-and-distance", "faq",
    ]);
    await expectFaqMatchesJsonLd(page, 6);
    for (const href of ["/aisho", "/love-type", "/love-type/aisho"]) {
      await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
    }
    // visible breadcrumb trail
    await expect(page.getByRole("navigation", { name: "パンくずリスト" })).toContainText("恋愛タイプ相性");
  }
});

test("Phase 6 pages reachable from /tools hub and phone menu", async ({ page }) => {
  await page.goto("/tools");
  for (const href of ["/signs/line", "/signs/shokuba", "/love-type/aisho"]) {
    await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.waitForFunction(() => Object.keys(document.querySelector("summary")!).some((k) => k.startsWith("__react")));
  await page.getByRole("banner").getByText("メニュー", { exact: true }).click();
  const menu = page.getByRole("navigation", { name: "すべてのメニュー" });
  await expect(menu.getByRole("link", { name: "脈あり LINEサイン" })).toHaveAttribute("href", "/signs/line");
  await expect(menu.getByRole("link", { name: "職場 脈ありサイン" })).toHaveAttribute("href", "/signs/shokuba");
  await expect(menu.getByRole("link", { name: "恋愛タイプ相性" })).toHaveAttribute("href", "/love-type/aisho");
});
