import { expect, test } from "@playwright/test";
import { TOOL_GROUPS, TOOLS } from "../lib/tools";

test("占い・診断 hub: every tool card opens, linked from the header and the phone menu", async ({ page, request }) => {
  await page.goto("/tools");
  await expect(page.getByRole("heading", { level: 1, name: "占い・診断いちらん" })).toBeVisible();
  const cards = page.locator("main ul > li a");
  await expect(cards).toHaveCount(TOOLS.length);
  for (const href of ["/draw", "/aisho", "/signs", "/love-type", "/soulmate", "/shinnen", "/print", "/collection", "/words", "/season"]) {
    await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
    expect((await request.get(href)).status(), href).toBe(200);
  }
  await expect(page.getByText(/有料|ログイン|レビュー|★/)).toHaveCount(0);

  // H2 sections + ItemList/Breadcrumb JSON-LD (audit issue 5)
  for (const group of TOOL_GROUPS) {
    await expect(page.getByRole("heading", { level: 2, name: group.title })).toBeVisible();
  }
  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
  const graph = jsonLd["@graph"] as { "@type": string; itemListElement?: { name: string; url?: string }[] }[];
  expect(graph.map((n) => n["@type"])).toEqual(["ItemList", "BreadcrumbList"]);
  expect(graph[0].itemListElement).toHaveLength(TOOLS.length);
  expect(graph[0].itemListElement?.map((i) => i.name)).toEqual(TOOLS.map((t) => t.title));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/tools$/);

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("banner").getByRole("navigation", { name: "メインメニュー" });
  await expect(nav.getByRole("link", { name: "占い・診断", exact: true })).toHaveAttribute("href", "/tools");
  // the header still fits: the logo never overlaps the menu
  const logo = await page.getByRole("banner").locator("a[translate=no]").boundingBox();
  const navBox = await nav.boundingBox();
  expect(logo!.x + logo!.width).toBeLessThanOrEqual(navBox!.x);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.waitForFunction(() => Object.keys(document.querySelector("summary")!).some((k) => k.startsWith("__react")));
  await page.getByRole("banner").getByText("メニュー", { exact: true }).click();
  const menu = page.getByRole("navigation", { name: "すべてのメニュー" });
  await menu.getByRole("link", { name: "占い・診断", exact: true }).click();
  await expect(page).toHaveURL(/\/tools$/);
});
