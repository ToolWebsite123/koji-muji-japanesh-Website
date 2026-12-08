import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { stubTurnstile } from "./ugc-helpers";

// Step 13: full check of every public page, phone (light) and desktop (dark):
// one h1, lang="ja", no horizontal scroll, no console errors, no serious a11y problems,
// and every internal link on the page opens.
const PAGES = [
  "/", "/draw", "/history", "/calendar", "/collection", "/diary", "/voice", "/post", "/aisho", "/signs",
  "/words", "/about-mikuji", "/faq", "/contact", "/about", "/terms", "/privacy", "/external", "/disclaimer",
  "/offline", "/admin", "/kore-wa-nai",
];

const MODES = [
  { name: "375 light", width: 375, height: 812, scheme: "light" as const },
  { name: "1280 dark", width: 1280, height: 800, scheme: "dark" as const },
];

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
}

for (const mode of MODES) {
  test.describe(`site audit ${mode.name}`, () => {
    test.use({ viewport: { width: mode.width, height: mode.height }, colorScheme: mode.scheme });

    for (const path of PAGES) {
      test(path, async ({ page }) => {
        await stubTurnstile(page);
        const errors: string[] = [];
        page.on("console", (m) => {
          if (m.type() === "error" && !(path === "/kore-wa-nai" && /404/.test(m.text()))) errors.push(m.text());
        });
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(path);
        await settle(page);

        await expect(page.locator("html")).toHaveAttribute("lang", "ja");
        await expect(page.locator("h1")).toHaveCount(1);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, "horizontal scroll").toBeLessThanOrEqual(0);

        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        const bad = axe.violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
        expect(bad, "a11y").toEqual([]);
        expect(errors, "console errors").toEqual([]);
      });
    }
  });
}

test("every internal link on every page opens", async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of PAGES.filter((p) => p !== "/kore-wa-nai" && p !== "/admin")) {
    await page.goto(path);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!)))
      links.add(href.split("#")[0]);
  }
  const broken: string[] = [];
  for (const href of links) {
    const res = await request.get(href, { maxRedirects: 0 });
    if (res.status() >= 400) broken.push(`${href} ${res.status()}`);
  }
  expect(links.size).toBeGreaterThan(20);
  expect(broken).toEqual([]);
});
