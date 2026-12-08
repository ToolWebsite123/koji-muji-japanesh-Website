import { expect, test } from "@playwright/test";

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

  test("admin is not linked from the site", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
  });
});
