import { request as httpRequest } from "node:http";
import { expect, test } from "@playwright/test";

// Share images (og:image / twitter:image) are absolute URLs on SITE_URL,
// the canonical domain, whatever host serves the page: that is what lets
// every public page be prerendered once and edge-cached. The image file
// itself is still served by this host at the same path.
const SITE_URL = "https://www.koimikujido-omikujido.com";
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

test.describe("og:image on SITE_URL (canonical domain)", () => {
  test("home: og:image and twitter:image are absolute on SITE_URL and load; canonical unchanged", async ({ page, request }) => {
    await page.goto("/");
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    const twitter = await page.locator('meta[name="twitter:image"]').getAttribute("content");
    expect(og).toMatch(new RegExp(`^${SITE_URL.replaceAll(".", "\\.")}/og/default-[a-f0-9]+\\.png$`));
    expect(twitter).toBe(og);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL);

    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/png");
  });

  test("kotoba message page: its own fortune image on SITE_URL; canonical unchanged", async ({ page, request }) => {
    await page.goto("/kotoba/f001");
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    const twitter = await page.locator('meta[name="twitter:image"]').getAttribute("content");
    expect(og).toMatch(new RegExp(`^${SITE_URL.replaceAll(".", "\\.")}/og/f001-[a-f0-9]+\\.png$`));
    expect(twitter).toBe(og);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/kotoba/f001`);

    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/png");
  });

  test("withSeo page (/tools): own og:image on SITE_URL; canonical unchanged", async ({ page }) => {
    await page.goto("/tools");
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og).toMatch(new RegExp(`^${SITE_URL.replaceAll(".", "\\.")}/og/page-tools-[a-f0-9]+\\.png$`));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/tools`);
  });

  test("tool pages: each has its own title OG image (og + twitter match, file loads)", async ({ page, request }) => {
    for (const slug of ["aisho", "signs", "love-type", "soulmate", "kataomoi", "fukuen", "shinnen", "season", "print", "words", "calendar", "tarot", "tanjoubi", "jinja", "omikuji-junban", "tools"]) {
      await page.goto(`/${slug}`);
      const og = await page.locator('meta[property="og:image"]').getAttribute("content");
      const twitter = await page.locator('meta[name="twitter:image"]').getAttribute("content");
      expect(og, slug).toMatch(new RegExp(`^${SITE_URL.replaceAll(".", "\\.")}/og/page-${slug}-[a-f0-9]+\\.png$`));
      expect(twitter, slug).toBe(og);
      const img = await request.get(new URL(og!).pathname);
      expect(img.status(), slug).toBe(200);
    }
  });

  test("served as workers.dev, og:image and canonical both stay on the domain", async () => {
    const { status, body } = await getWithHost("/", WORKERS_HOST);
    expect(status).toBe(200);
    expect(metaContent(body, "og:image")).toMatch(
      new RegExp(`^${SITE_URL.replaceAll(".", "\\.")}/og/default-[a-f0-9]+\\.png$`),
    );
    expect(body).toMatch(new RegExp(`<link[^>]*rel="canonical"[^>]*href="${SITE_URL.replaceAll(".", "\\.")}"`));
  });
});
