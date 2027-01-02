import http from "node:http";
import { expect, test } from "@playwright/test";
import { ADMIN_TEST_SECRET, gotoAdmin, gotoForm, loginAdmin, stubTurnstile, uniq } from "./ugc-helpers";

// /admin is the owner's door: ADMIN_SECRET password at /admin/login +
// signed session cookie (7 days). Without a session /admin and
// /api/admin/* are a plain 404 with no hint. No user accounts, no
// Cloudflare Access. Local E2E uses a dummy secret from .dev.vars.
test.describe("admin", () => {
  test("without login /admin and /api/admin/* are a plain 404; only /admin/login has the password box", async ({
    page,
    request,
    baseURL,
  }) => {
    const res = await page.goto("/admin");
    expect(res?.status()).toBe(404);
    await expect(page.getByLabel("パスワード")).toHaveCount(0);
    await expect(page.getByText(/管理画面|確認待ち/)).toHaveCount(0);

    const tabbed = await page.goto("/admin?tab=voice&view=pending");
    expect(tabbed?.status()).toBe(404);

    for (const path of ["/api/admin/update", "/api/admin/logout"]) {
      const api = await request.post(path, {
        headers: { Origin: baseURL! },
        data: { kind: "voice", id: 1, action: "approve" },
      });
      expect(api.status(), path).toBe(404);
      expect(await api.text(), path).toBe("Not Found");
    }

    await page.goto("/admin/login");
    await expect(page.getByRole("heading", { name: "管理画面" })).toBeVisible();
    await expect(page.getByLabel("パスワード")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("wrong password is refused, right password opens with a 7-day strict cookie, logout closes", async ({
    page,
    request,
    baseURL,
  }) => {
    // Cookie attributes on the login response itself
    const login = await request.post("/api/admin/login", {
      headers: { Origin: baseURL! },
      data: { secret: ADMIN_TEST_SECRET },
    });
    expect(login.status()).toBe(200);
    const cookie = login.headers()["set-cookie"] ?? "";
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).toContain(`Max-Age=${7 * 24 * 60 * 60}`);

    await page.goto("/admin/login");
    await page.getByLabel("パスワード").fill("wrong-secret-value");
    await page.getByRole("button", { name: "ログイン" }).click();
    await expect(page.getByText(/パスワードがちがいます/)).toBeVisible();

    await page.getByLabel("パスワード").fill(ADMIN_TEST_SECRET);
    await page.getByRole("button", { name: "ログイン" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("button", { name: "ログアウト" })).toBeVisible();
    // Tabs with pending counters: 恋の声 / みんなの声 / 通報 / お問い合わせ
    for (const name of [/恋の声（確認待ち \d+）/, /みんなの声（確認待ち \d+）/, /通報（\d+件）/, /お問い合わせ（未読 \d+）/]) {
      await expect(page.getByRole("main").getByRole("link", { name })).toBeVisible();
    }

    await page.getByRole("button", { name: "ログアウト" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByLabel("パスワード")).toBeVisible();
    const after = await page.goto("/admin");
    expect(after?.status()).toBe(404);
  });

  test("five wrong tries block the IP: even the right password is refused, other IPs still work", async ({
    request,
    baseURL,
  }) => {
    const ip = "203.0.113.99"; // simulated Cloudflare IP for this test only
    const attempt = (secret: string, from = ip) =>
      request.post("/api/admin/login", {
        headers: { Origin: baseURL!, "cf-connecting-ip": from },
        data: { secret },
      });
    for (let i = 0; i < 5; i++) {
      expect((await attempt("wrong-secret-value")).status(), `wrong try ${i + 1}`).toBe(401);
    }
    const sixth = await attempt("wrong-secret-value");
    expect(sixth.status()).toBe(429);
    expect(Number(sixth.headers()["retry-after"])).toBeGreaterThan(0);
    // The right password is also refused during the block
    expect((await attempt(ADMIN_TEST_SECRET)).status()).toBe(429);
    // A different IP is unaffected
    expect((await attempt(ADMIN_TEST_SECRET, "203.0.113.100")).status()).toBe(200);
  });

  test("admin API refuses cross-site and bad requests with no hint", async ({ page, baseURL }) => {
    await loginAdmin(page);
    const other = await page.request.post("/api/admin/update", {
      headers: { Origin: "https://evil.example" },
      data: { kind: "voice", id: 1, action: "approve" },
    });
    expect(other.status()).toBe(404);
    expect(await other.text()).toBe("Not Found");
    const bad = await page.request.post("/api/admin/update", {
      headers: { Origin: baseURL! },
      data: { kind: "voice", id: 1, action: "delete_all" },
    });
    expect(bad.status()).toBe(400);
    const missing = await page.request.post("/api/admin/update", {
      headers: { Origin: baseURL! },
      data: { kind: "voice", id: 999999, action: "approve" },
    });
    expect(missing.status()).toBe(404);
  });

  test("公開 / 非公開 / 削除 work on 恋の声, and みんなの声 gets status + short reply", async ({ page, baseURL }) => {
    const tag = uniq();
    const postText = `管理画面のテスト投稿です。${tag}、今日もがんばります。`;
    const created = await page.request.post("/api/post", {
      headers: { Origin: baseURL! },
      data: { body: postText, token: "XXXX.DUMMY.TOKEN.XXXX" },
    });
    expect(created.status()).toBe(200);

    await gotoAdmin(page, "/admin?tab=post&view=pending");
    const card = page.getByRole("listitem").filter({ hasText: tag });
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: "公開", exact: true }).click();
    await expect(page.getByRole("listitem").filter({ hasText: tag })).toHaveCount(0);

    await gotoAdmin(page, "/admin?tab=post&view=approved");
    const publicCard = page.getByRole("listitem").filter({ hasText: tag });
    await expect(publicCard).toBeVisible();
    await publicCard.getByRole("button", { name: "非公開", exact: true }).click();
    await expect(page.getByRole("listitem").filter({ hasText: tag })).toHaveCount(0);

    await gotoAdmin(page, "/admin?tab=post&view=hidden");
    const hiddenCard = page.getByRole("listitem").filter({ hasText: tag });
    await expect(hiddenCard).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await hiddenCard.getByRole("button", { name: "削除", exact: true }).click();
    await expect(page.getByRole("listitem").filter({ hasText: tag })).toHaveCount(0);

    // みんなの声: status select + short reply, then 公開
    const voiceTitle = `管理テスト ${tag}`;
    const voice = await page.request.post("/api/voice", {
      headers: { Origin: baseURL! },
      data: {
        category: "design",
        title: voiceTitle,
        body: "管理画面のテストのための声です。よろしくお願いします。",
        token: "XXXX.DUMMY.TOKEN.XXXX",
      },
    });
    expect(voice.status()).toBe(200);
    await gotoAdmin(page, "/admin?tab=voice&view=pending");
    const voiceCard = page.getByRole("listitem").filter({ hasText: voiceTitle });
    await expect(voiceCard).toBeVisible();
    await voiceCard.getByLabel("状況").selectOption("considering");
    await expect(page.getByRole("listitem").filter({ hasText: voiceTitle })).toContainText("検討中");
    const refreshed = page.getByRole("listitem").filter({ hasText: voiceTitle });
    await refreshed.getByPlaceholder("ひとこと返信（公開されます）").fill("ありがとう、考えてみます。");
    await refreshed.getByRole("button", { name: "返信を保存" }).click();
    await expect(
      page.getByRole("listitem").filter({ hasText: voiceTitle }).getByPlaceholder("ひとこと返信（公開されます）"),
    ).toHaveValue("ありがとう、考えてみます。");
    await page
      .getByRole("listitem")
      .filter({ hasText: voiceTitle })
      .getByRole("button", { name: "公開", exact: true })
      .click();
    await expect(page.getByRole("listitem").filter({ hasText: voiceTitle })).toHaveCount(0);

    // 通報 tab opens (reported items from both kinds)
    await page.goto("/admin?tab=reported");
    await expect(page.getByRole("main").getByRole("link", { name: /通報（\d+件）/ })).toBeVisible();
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

    await gotoAdmin(page, "/admin?tab=contact&view=new");
    const item = page.locator("li", { hasText: marker });
    await expect(item).toBeVisible();
    await expect(item.getByRole("link", { name: "owner-test@example.com" })).toBeVisible();

    await item.getByRole("button", { name: "既読にする" }).click();
    await expect(page.locator("li", { hasText: marker })).toHaveCount(0);
    await gotoAdmin(page, "/admin?tab=contact&view=read");
    const readItem = page.locator("li", { hasText: marker });
    await expect(readItem).toBeVisible();

    page.once("dialog", (d) => d.accept());
    await readItem.getByRole("button", { name: "削除", exact: true }).click();
    await expect(page.locator("li", { hasText: marker })).toHaveCount(0);
  });

  test("admin is not linked from the site", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
  });
});

// The same built Worker, asked with the production host name
function ask(baseURL: string, method: string, path: string, headers: Record<string, string>, body = "") {
  const { port } = new URL(baseURL);
  return new Promise<{ status: number; text: string }>((resolve, reject) => {
    const req = http.request(
      { host: "localhost", port, path, method, headers: { Host: "www.koimikujido-omikujido.com", "Content-Length": Buffer.byteLength(body), ...headers } },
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

test("production host: /admin is a plain 404 and /api/admin is closed without a session", async ({ baseURL }) => {
  // The host name really reaches the Worker: a normal page works
  expect((await ask(baseURL!, "GET", "/faq", {})).status).toBe(200);

  const tricks: Record<string, string>[] = [
    {},
    { "X-Forwarded-Host": "localhost" },
    { "Cf-Access-Jwt-Assertion": "eyJhbGciOiJub25lIn0.eyJlbWFpbCI6Im1lQGV4YW1wbGUuY29tIn0.x" },
    { Cookie: "kk_admin=forged" },
  ];
  for (const extra of tricks) {
    const page = await ask(baseURL!, "GET", "/admin?tab=voice&view=pending", extra);
    expect(page.status, JSON.stringify(extra)).toBe(404);
    expect(page.text).not.toContain("パスワード");
    expect(page.text).not.toContain("投稿一覧");
    for (const path of ["/api/admin/update", "/api/admin/logout"]) {
      const api = await ask(
        baseURL!,
        "POST",
        path,
        { "Content-Type": "application/json", Origin: "https://www.koimikujido-omikujido.com", ...extra },
        JSON.stringify({ kind: "voice", id: 1, action: "approve" }),
      );
      expect(api.status, `${path} ${JSON.stringify(extra)}`).toBe(404);
      expect(api.text).toBe("Not Found");
    }
  }
});
