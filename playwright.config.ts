import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Use existing local Chrome if Playwright's default browser isn't installed
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const useChrome = process.env.CI ? undefined : existsSync(chromePath) ? "chrome" : undefined;

// E2E runs against a fresh production build (vite preview) on its own port.
// vinext allows only one dev server per folder, and the build is closer to
// what Cloudflare will run.
const PORT = 5180;
// Tests never touch the normal local database: they use this folder, emptied before every run
const STATE_DIR = ".cloudflare/e2e-state";
const BASE = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  // The preview build runs on one local worker; give slow first loads a little more time
  timeout: 120_000, // long user journeys on a slow PC
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE,
    headless: true,
    channel: useChrome,
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  },
  webServer: {
    command: `node scripts/reset-e2e-state.mjs && npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: BASE,
    env: { KOI_STATE_DIR: STATE_DIR },
    // Never reuse a running server: it could be using the real local database
    reuseExistingServer: false,
    timeout: 240_000,
  },
});

