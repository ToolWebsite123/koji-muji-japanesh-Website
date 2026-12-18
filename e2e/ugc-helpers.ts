import type { BrowserContext, Page } from "@playwright/test";

// Stand-in for Cloudflare's Turnstile script: no network, always gives the test token
// (the local server uses Cloudflare's public test secret, which accepts it).
export async function stubTurnstile(target: Page | BrowserContext) {
  await target.route("https://challenges.cloudflare.com/**", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `window.turnstile={render:function(el,o){setTimeout(function(){o.callback("XXXX.DUMMY.TOKEN.XXXX")},50);return "t"+Math.random()},reset:function(){},remove:function(){}};`,
    }),
  );
}

// Short random tag in hiragana (random latin letters could form an NG word by chance)
const KANA = "あいうえおかきくけこさすせそたてとなにぬ";
export const uniq = () => Array.from({ length: 6 }, () => KANA[Math.floor(Math.random() * KANA.length)]).join("");

// Open a page with a posting form and wait until React is running
// (the form loads the Turnstile script from an effect after hydration).
export async function gotoForm(page: Page, url: string) {
  const ready = page.waitForRequest(/challenges\.cloudflare\.com/);
  await page.goto(url);
  await ready;
}

// The admin door needs the local dummy ADMIN_SECRET from .dev.vars
// (never a real secret; see DEPLOY.md). Override with E2E_ADMIN_SECRET.
export const ADMIN_TEST_SECRET = process.env.E2E_ADMIN_SECRET ?? "local-e2e-admin-secret";

// Log in once per browser context (session cookie), if needed.
// /admin itself is a plain 404 without a session; the password box
// lives at /admin/login and redirects to /admin when already logged in.
export async function loginAdmin(page: Page) {
  await page.goto("/admin/login");
  const secretBox = page.getByLabel("パスワード");
  if ((await secretBox.count()) > 0) {
    await secretBox.fill(ADMIN_TEST_SECRET);
    await page.getByRole("button", { name: "ログイン" }).click();
  }
  await page.getByRole("heading", { name: "管理画面" }).waitFor();
  await page.getByRole("button", { name: "ログアウト" }).waitFor();
}

// Open /admin (logged in) and wait until React runs
export async function gotoAdmin(page: Page, url: string) {
  await loginAdmin(page);
  await page.goto(url);
  await hydrated(page, "main li button");
}

// Wait until React runs on this element (server HTML is visible before that)
export async function hydrated(page: Page, selector: string) {
  await page.waitForFunction((s) => {
    const el = document.querySelector(s);
    return el && Object.keys(el).some((k) => k.startsWith("__react"));
  }, selector);
}
