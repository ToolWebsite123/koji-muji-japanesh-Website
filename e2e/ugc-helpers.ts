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

// Open /admin and wait until React runs: a click before that does nothing
export async function gotoAdmin(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => {
    const btn = document.querySelector("main li button");
    return btn && Object.keys(btn).some((k) => k.startsWith("__react"));
  });
}
