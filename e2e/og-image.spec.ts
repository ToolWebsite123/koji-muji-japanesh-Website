import { request as httpRequest } from "node:http";
import { expect, test } from "@playwright/test";

// Share images (og:image / twitter:image) must be absolute URLs on the host
// serving the page (workers.dev today, koimikujido.com later, localhost in
// this test) so LINE/X previews load. Canonicals stay on SITE_URL.
const SITE_URL = "https://koimikujido.com";
const WORKERS_HOST = "koji-muji-japanesh-website.counternumber139.workers.dev";

// Raw request with a chosen Host header (a browser will not send one)
function getWithHost(path: string, host: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ host: "localhost", port: 5180, path, headers: { host } }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body }));
    });
    req.on("error", reject);
    req.end();
  });
}

function metaContent(html: string, attr: string): string | null {
  const tag = html.match(new RegExp(`<meta[^>]*(?:property|name)="${attr}"[^>]*>`))?.[0];
  return tag?.match(/content="([^"]*)"/)?.[1] ?? null;
}

test.describe("og:image on the current host", () => {
  test("home: og:image and twitter:image are absolute on this host and load; canonical unchanged", async ({ page, request }) => {
    await page.goto("/");
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    const twitter = await page.locator('meta[name="twitter:image"]').getAttribute("content");
    expect(og).toMatch(/^http:\/\/localhost:5180\/og\/default-[a-f0-9]+\.png$/);
    expect(twitter).toBe(og);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL);

    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/png");
  });

  test("kotoba message page: its own fortune image on this host; canonical unchanged", async ({ page, request }) => {
    await page.goto("/kotoba/f001");
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    const twitter = await page.locator('meta[name="twitter:image"]').getAttribute("content");
    expect(og).toMatch(/^http:\/\/localhost:5180\/og\/f001-[a-f0-9]+\.png$/);
    expect(twitter).toBe(og);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/kotoba/f001`);

    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/png");
  });

  test("withSeo page (/tools): og:image on this host; canonical unchanged", async ({ page }) => {
    await page.goto("/tools");
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og).toMatch(/^http:\/\/localhost:5180\/og\/default-[a-f0-9]+\.png$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/tools`);
  });

  test("served as workers.dev, og:image follows that host; canonical stays on the domain", async () => {
    const { status, body } = await getWithHost("/", WORKERS_HOST);
    expect(status).toBe(200);
    expect(metaContent(body, "og:image")).toMatch(
      new RegExp(`^https://${WORKERS_HOST.replaceAll(".", "\\.")}/og/default-[a-f0-9]+\\.png$`),
    );
    expect(body).toMatch(new RegExp(`<link[^>]*rel="canonical"[^>]*href="${SITE_URL.replaceAll(".", "\\.")}"`));
  });
});
