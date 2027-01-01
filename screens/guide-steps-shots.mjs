// Screenshots of arrow step-image sections: home/aisho/guide, 375+1280.
// Usage: node screens/guide-steps-shots.mjs [baseURL]
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://localhost:5199";
const OUT = "screens/guide-steps";
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
for (const [name, width, height] of [["375", 375, 812], ["1280", 1280, 900]]) {
  const ctx = await browser.newContext({ baseURL: base, viewport: { width, height }, colorScheme: "light" });
  await ctx.addInitScript(() => { try { localStorage.setItem("koikoto:consent:v1", "declined"); } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  for (const [label, path] of [["home", "/"], ["aisho", "/aisho"], ["guide", "/guide"]]) {
    await page.goto(path);
    await page.waitForTimeout(900);
    const section = page.locator("section", { hasText: "画像で使い方" }).first();
    const target = label === "guide" ? page.locator("main ul li").first() : section;
    await target.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.screenshot({ path: `${OUT}/${label}-${name}.png` });
    console.log(`${label}-${name} overflow=${overflow}`);
  }
  console.log(`${name} console errors: ${errors.length ? errors.join(" | ") : "0"}`);
  await ctx.close();
}
await browser.close();
