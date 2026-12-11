// Full-page phone screenshots (375px, light and dark) for before/after design checks.
// Usage: node scripts/screens.mjs <outDir> [baseURL] [page ...]
// Needs a running server (for example `vite preview`). Draws one result through the API.
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const [outDir = "screens/now", baseURL = "http://localhost:4173", ...only] = process.argv.slice(2);
const PAGES = only.length
  ? only
  : ["/", "/draw", "/collection", "/aisho", "/diary", "/post", "/voice", "/kore-wa-nai", "RESULT"];
const PROFILE = {
  nickname: "ゆい",
  honorific: "chan",
  gender: "secret",
  targetGender: "secret",
  lifeStage: "secret",
  relation: "classmate",
  status: "kataomoi",
  blur: false,
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" });

for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({
    baseURL,
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 2,
    colorScheme: scheme,
  });
  // Skip the consent banner so it does not cover the page
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("koikoto:consent:v1", "declined");
    } catch {}
  });
  const page = await ctx.newPage();
  for (const path of PAGES) {
    let url = path;
    if (path === "RESULT") {
      const res = await page.request.post("/api/draw", { data: PROFILE });
      url = `/result/${(await res.json()).slug}`;
    }
    await page.goto(url);
    await page.waitForLoadState("load");
    await page.waitForTimeout(1500);
    const name = path === "RESULT" ? "result" : path === "/" ? "home" : path.replace(/\//g, "_").replace(/^_/, "");
    await page.screenshot({ path: `${outDir}/${name}-${scheme}.png`, fullPage: true });
    console.log(`${name}-${scheme}`);
  }
  await ctx.close();
}
await browser.close();
