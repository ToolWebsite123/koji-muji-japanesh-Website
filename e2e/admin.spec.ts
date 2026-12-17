import http from "node:http";
import { expect, test } from "@playwright/test";
import { gotoAdmin, gotoForm, stubTurnstile } from "./ugc-helpers";

// Step 2: /admin is for the owner only. Locally (localhost) it opens; the API
// refuses requests from other sites. In production Cloudflare Access protects it.
test.describe("admin", () => {
  test("admin page opens on localhost and is never indexed", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "管理画面" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await page.getByRole("main").getByRole("link", { name: /恋の声/ }).click();
    await expect(page).toHaveURL(/kind=post/);
  });

  test("admin API refuses cross-site and bad requests", async ({ request, baseURL }) => {
    const other = await request.post("/api/admin/update", {
      headers: { Origin: "https://evil.example" },
      data: { kind: "voice", id: 1, action: "approve" },
    });
    expect(other.status()).toBe(403);
    const bad = await request.post("/api/admin/update", {
      headers: { Origin: baseURL! },
      data: { kind: "voice", id: 1, action: "delete_all" },
    });
    expect(bad.status()).toBe(400);
    const missing = await request.post("/api/admin/update", {
      headers: { Origin: baseURL! },
      data: { kind: "voice", id: 999999, action: "approve" },
    });
    expect(missing.status()).toBe(404);
  });

  test("contact messages appear in the admin tab and can be read and deleted", async ({ page }) => {
    const marker = `管理画面テスト${Date.now()}`;
    await stubTurnstile(page);
    await gotoForm(page, "/contact");
    await page.locator("#contact-message").fill(`${marker}、使いかたを教えてください。`);
    await page.locator("#contact-email").fill("owner-test@example.com");
    await page.locator("#contact-agree").check();
    await page.getByRole("button", { name: "送信する" }).click();
    await expect(page.getByText("送信しました。ありがとうございます。")).toBeVisible();

    await gotoAdmin(page, "/admin?kind=contact&view=new");
    const item = page.locator("li", { hasText: marker });
    await expect(item).toBeVisible();
    await expect(item.getByRole("link", { name: "owner-test@example.com" })).toBeVisible();

    await item.getByRole("button", { name: "既読にする" }).click();
    await expect(page.locator("li", { hasText: marker })).toHaveCount(0);
    await gotoAdmin(page, "/admin?kind=contact&view=read");
    const readItem = page.locator("li", { hasText: marker });
    await expect(readItem).toBeVisible();

    page.once("dialog", (d) => d.accept());
    await readItem.getByRole("button", { name: "削除する" }).click();
    await expect(page.locator("li", { hasText: marker })).toHaveCount(0);
  });

  test("admin is not linked from the site", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
  });
});

// Owner fix 7: the same built Worker, asked with the production host name
function ask(baseURL: string, method: string, path: string, headers: Record<string, string>, body = "") {
  const { port } = new URL(baseURL);
  return new Promise<{ status: number; text: string }>((resolve, reject) => {
    const req = http.request(
      { host: "localhost", port, path, method, headers: { Host: "koimikujido.com", "Content-Length": Buffer.byteLength(body), ...headers } },
      (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (c: string) => (text += c));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, text }));
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}

test("production host: /admin and /api/admin are closed without a valid Access token", async ({ baseURL }) => {
  // The host name really reaches the Worker: a normal page works
  expect((await ask(baseURL!, "GET", "/faq", {})).status).toBe(200);

  const tricks: Record<string, string>[] = [
    {},
    { "X-Forwarded-Host": "localhost" },
    { "Cf-Access-Jwt-Assertion": "eyJhbGciOiJub25lIn0.eyJlbWFpbCI6Im1lQGV4YW1wbGUuY29tIn0.x" },
    { "Cf-Access-Authenticated-User-Email": "me@example.com" },
  ];
  for (const extra of tricks) {
    const page = await ask(baseURL!, "GET", "/admin?kind=voice&view=pending", extra);
    expect(page.status, JSON.stringify(extra)).toBe(404);
    expect(page.text).not.toContain("投稿一覧");
    for (const proto of ["http", "https"]) {
      const api = await ask(
        baseURL!,
        "POST",
        "/api/admin/update",
        { "Content-Type": "application/json", Origin: `${proto}://koimikujido.com`, ...extra },
        JSON.stringify({ kind: "voice", id: 1, action: "approve" }),
      );
      expect(api.status, JSON.stringify(extra)).toBe(403);
    }
  }
});
