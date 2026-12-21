import { expect, test } from "@playwright/test";

// PHASE 4 (2026-12-21): /jinja 縁結び神社
test("縁結び神社: title, one H1, H2 ids, 5 shrines with official links, FAQ = JSON-LD, wiring", async ({
  page,
  request,
}) => {
  await page.goto("/jinja");
  await expect(page).toHaveTitle("縁結び神社｜恋愛おみくじが引ける神社と参拝の作法｜恋ことみくじ");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByText("短い答え")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/jinja$/);

  const h2Ids = await page.locator("h2").evaluateAll((els) => els.map((el) => el.id));
  expect(h2Ids).toEqual([
    "how-to-choose",
    "shrine-list",
    "by-area",
    "reading-slip",
    "real-vs-online",
    "manners",
    "before-you-go",
    "enjoy-safely",
    "faq",
  ]);

  for (const id of ["tokyo-daijingu", "kawagoe-hikawa", "kifune", "koinoki", "tsuyutenjin"]) {
    await expect(page.locator(`#shrine-${id}`)).toBeVisible();
    await expect(page.locator(`#shrine-${id} a[target="_blank"]`)).toHaveAttribute(
      "rel",
      /noopener/,
    );
  }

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

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/jinja");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("/jinja");
  await expect(page.getByRole("link", { name: "おみくじ順番" }).first()).toBeVisible();
});
