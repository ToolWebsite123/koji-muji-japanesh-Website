import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Use existing local Chrome if Playwright's default browser isn't installed
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const useChrome = process.env.CI ? undefined : existsSync(chromePath) ? "chrome" : undefined;

// E2E runs against a fresh production build (vite preview) on its own port.
// vinext allows only one dev server per folder, and the build is closer to
// what Cloudflare will run.
const PORT = 5180;
const BASE = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  // The preview build runs on one local worker; give slow first loads a little more time
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE,
    headless: true,
    channel: useChrome,
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});

