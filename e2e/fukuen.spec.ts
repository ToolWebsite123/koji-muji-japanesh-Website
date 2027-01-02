import { expect, test } from "@playwright/test";

// /fukuen: guide + tool page for 復縁占い (tab "14 Fukuen").
// Teen-safe contact boundaries are part of the page, not fine print.
test.describe("fukuen page", () => {
  test("hero, guide cards, body sections and FAQ render", async ({ page }) => {
    const res = await page.goto("/fukuen");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/復縁占い/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("heading", { name: "こんな気持ち、ありませんか" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "やさしい小さな一歩" })).toBeVisible();
    for (const id of ["yarikata", "kekka", "kanosei", "shindan", "renraku", "block", "toha", "ataru", "kokoro", "chugakusei", "furikaeri", "hoka", "faq"]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await expect(page.locator("main details")).toHaveCount(9);
    await expect(page.getByText("別のアカウントや共通の友だち経由で連絡するのはやめましょう")).toBeVisible();
    await expect(page.getByText("追いメッセージを重ねない")).toBeVisible();
  });

  test("CTA opens the draw with 復縁したい preselected", async ({ page }) => {
    await page.goto("/fukuen");
    await page.getByRole("link", { name: "復縁したいで恋みくじをひく" }).click();
    await expect(page).toHaveURL(/\/draw\?status=fukuen/);
    await expect(page.locator("#status-fukuen")).toBeChecked();
  });

  test("JSON-LD parses and FAQ matches the visible questions", async ({ page }) => {
    await page.goto("/fukuen");
    const graphs = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent ?? "{}")),
    );
    const types = graphs.flatMap((g) => (g["@graph"] ?? []).map((n: { "@type": string }) => n["@type"]));
    expect(types).toEqual(expect.arrayContaining(["WebApplication", "BreadcrumbList", "HowTo", "ItemList", "FAQPage"]));
    const faq = graphs.flatMap((g) => g["@graph"] ?? []).find((n: { "@type": string }) => n["@type"] === "FAQPage");
    expect(faq.mainEntity).toHaveLength(9);
  });

  test("indexable: canonical, sitemap and llms.txt list it; no noindex", async ({ page, request }) => {
    await page.goto("/fukuen");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/fukuen$/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/fukuen");
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toContain("https://www.koimikujido-omikujido.com/fukuen");
  });

  test("internal links: worry guides, aisho and tools hub", async ({ page }) => {
    await page.goto("/fukuen");
    await expect(page.locator('main a[href="/worry/fukuen"]:visible').first()).toBeVisible();
    await expect(page.locator('main a[href="/worry/shitsuren"]:visible').first()).toBeVisible();
    await expect(page.locator('main a[href="/aisho"]:visible').first()).toBeVisible();
    await page.goto("/tools");
    // Scope to main: the footer also has a 復縁占い link with the same name.
    const toolsCard = page.locator("main").getByRole("link", { name: /復縁占い/ });
    await expect(toolsCard).toBeVisible();
    await expect(toolsCard).toHaveAttribute("href", "/fukuen");
    await page.goto("/worry/fukuen");
    await expect(page.getByRole("link", { name: "復縁占い →" })).toBeVisible();
    await page.goto("/worry/shitsuren");
    await expect(page.getByRole("link", { name: "復縁占い →" })).toBeVisible();
  });
});

test("Phase 5: 振り返りチェック + はっきりモード toggle (default off, wording changes)", async ({ page }) => {
  await page.goto("/fukuen#furikaeri");
  await expect(page.getByRole("heading", { name: /振り返りチェック/ })).toBeVisible();
  const toggle = page.getByLabel(/はっきりモード/);
  await expect(toggle).not.toBeChecked();
  const api: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/")) api.push(r.url()); });
  for (const label of [
    "すれ違いや価値観のちがいで、理由を言葉にできる",
    "3か月以上",
    "もう一度、関係を築き直したい",
    "連絡は取れていて、拒まれていない",
  ]) {
    await page.getByLabel(label).check();
  }
  await page.getByRole("button", { name: "振り返りの結果を見る" }).click();
  await expect(page.locator("#fukuen-check-result")).toContainText("理由と望みが見えてきました");
  await expect(page.getByText(/復縁できるかどうかは相手の意思にもよる/)).toBeVisible();
  await toggle.check();
  await expect(page.getByText(/はっきり言います。考える材料はそろってきました/)).toBeVisible();
  await toggle.uncheck();
  await expect(page.getByText(/復縁できるかどうかは相手の意思にもよる/)).toBeVisible();
  expect(api).toEqual([]);
});
