import { expect, test } from "@playwright/test";

// Owner decision: the site has no login and no locked content
test.describe("no login, nothing locked", () => {
  test("login and account routes do not exist", async ({ request }) => {
    for (const path of ["/login", "/me", "/api/auth/session", "/api/auth/csrf", "/api/me/sync", "/api/auth-dev/login"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(404);
    }
  });

  test("no login link anywhere in the header, menu or footer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href="/login"], a[href="/me"]')).toHaveCount(0);
    // Header/menu/footer only: the home FAQ itself says ログインもなく
    await expect(page.locator("header, footer").getByText(/ログイン|マイページ/)).toHaveCount(0);
  });

  test("図鑑 shows unseen fortunes as not met yet, never locked", async ({ page }) => {
    await page.goto("/collection");
    await expect(page.getByText("まだ出会っていない", { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/鍵|ロック|ログイン/)).toHaveCount(0);
  });
});
