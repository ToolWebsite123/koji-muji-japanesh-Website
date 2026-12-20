import AxeBuilder from "@axe-core/playwright";
import { expect, request as pwRequest, test, type Page } from "@playwright/test";
import { stubTurnstile } from "./ugc-helpers";

// Step 13: full check of every public page, phone (light and dark) and desktop (dark),
// plus one result page per fortune level on the phone:
// one h1, lang="ja", no horizontal scroll, no console errors, no serious a11y problems,
// and every internal link on the page opens.
const PAGES = [
  "/", "/draw", "/history", "/calendar", "/collection", "/diary", "/voice", "/post", "/aisho", "/signs",
  "/words", "/about-mikuji", "/faq", "/contact", "/about", "/terms", "/privacy", "/external", "/disclaimer",
  "/offline", "/admin", "/kore-wa-nai", "/kotoba", "/kotoba/f001", "/kotoba?kikkyo=daikyo&status=fukuen", "/shinnen", "/print?n=10&s=7", "/love-type", "/soulmate", "/tools", "/season", "/kataomoi", "/fukuen",
];

const MODES = [
  { name: "375 light", width: 375, height: 812, scheme: "light" as const },
  { name: "375 dark", width: 375, height: 812, scheme: "dark" as const },
  { name: "1280 dark", width: 1280, height: 800, scheme: "dark" as const },
];

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
}

async function audit(page: Page, path: string, theme: "light" | "dark") {
  // The site opens in dark for everyone; the theme toggle choice is what picks light
  await page.addInitScript((t) => localStorage.setItem("koikoto:theme:v1", t), theme);
  await stubTurnstile(page);
  const errors: string[] = [];
  page.on("console", (m) => {
    // /kore-wa-nai and /admin (no session) are plain 404s on purpose; the
    // browser logs that 404 as a console error, which is not a page bug.
    if (m.type() === "error" && !((path === "/kore-wa-nai" || path === "/admin") && /404/.test(m.text()))) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(path);
  await settle(page);

  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.locator("h1")).toHaveCount(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `${path} horizontal scroll`).toBeLessThanOrEqual(0);

  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  const bad = axe.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
  expect(bad, `${path} a11y`).toEqual([]);
  expect(errors, `${path} console errors`).toEqual([]);
}

for (const mode of MODES) {
  test.describe(`site audit ${mode.name}`, () => {
    test.use({ viewport: { width: mode.width, height: mode.height }, colorScheme: mode.scheme });

    for (const path of PAGES) {
      test(path, async ({ page }) => audit(page, path, mode.scheme));
    }
  });
}

// One result page for each level (new devices draw until all six have come up)
test("result pages of every level at 375px, light and dark", async ({ browser, baseURL }) => {
  test.setTimeout(400_000);
  const data = { nickname: "", honorific: "secret", gender: "secret", targetGender: "secret", lifeStage: "secret", relation: "secret", status: "secret", blur: false };
  const found = new Map<string, string>();
  for (let i = 0; i < 600 && [...found.keys()].filter((k) => k !== "daidaikichi").length < 6; i++) {
    const device = await pwRequest.newContext({ baseURL });
    const { slug, kikkyo } = (await (await device.post("/api/draw", { data, headers: { Origin: baseURL! } })).json()) as { slug: string; kikkyo: string };
    found.set(kikkyo, slug);
    await device.dispose();
  }
  expect(found.size).toBeGreaterThanOrEqual(6);
  for (const colorScheme of ["light", "dark"] as const) {
    for (const slug of found.values()) {
      const ctx = await browser.newContext({ baseURL, viewport: { width: 375, height: 812 }, colorScheme });
      await audit(await ctx.newPage(), `/result/${slug}`, colorScheme);
      await ctx.close();
    }
  }
});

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
