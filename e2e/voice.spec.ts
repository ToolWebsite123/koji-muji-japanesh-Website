import { expect, test } from "@playwright/test";
import { SITE_URL } from "../lib/site-url";
import { gotoAdmin, gotoForm, stubTurnstile, uniq } from "./ugc-helpers";

// Step 3: みんなの声ボード
test.describe("みんなの声ボード", () => {
  test("SEO metadata: title, description, canonical and OG (params canonicalize to /voice)", async ({ page }) => {
    await page.goto("/voice?sort=popular&page=2");
    await expect(page).toHaveTitle("みんなの声ボード｜恋ことみくじ");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/voice`);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "みんなの声ボード｜恋ことみくじ");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${SITE_URL}/voice`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  });

  test("post -> pending -> owner approves -> like / undo -> similar hint -> status + reply -> 3 reports hide it", async ({ page, browser, baseURL }) => {
    await stubTurnstile(page);
    const tag = uniq();
    const title = `夜でも見やすい色 ${tag}`;
    await gotoForm(page, "/voice");
    await expect(page.getByRole("heading", { name: "みんなの声ボード" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "みんなの声で生まれた機能" })).toBeVisible();

    // Bad input is stopped in the browser
    await page.getByLabel("タイトル").fill("見て https://example.com");
    await expect(page.getByText("URLやリンクは書けません。")).toBeVisible();
    await page.getByLabel("タイトル").fill("LINE ID: koi_love22");
    await expect(page.getByText(/LINE IDやSNSのアカウント/)).toBeVisible();

    // Good post
    await page.getByRole("radio", { name: "デザイン" }).check({ force: true });
    await expect(page.getByRole("radio", { name: "デザイン" })).toBeChecked();
    await page.getByLabel("タイトル").fill(title);
    await page.getByLabel("内容").fill("夜にひらくと少しまぶしいので、やさしい色の画面があるとうれしいです。");
    const sent = page.waitForResponse((r) => r.url().endsWith("/api/voice") && r.request().method() === "POST");
    await page.getByRole("button", { name: "声を送る" }).click();
    const { id } = (await (await sent).json()) as { id: number };
    expect(id).toBeGreaterThan(0);
    await expect(page.getByText("ありがとう！声が届きました")).toBeVisible();

    // Pending: only the sender sees it, as 確認中
    await page.reload();
    await expect(page.getByText("あなたが送った声")).toBeVisible();
    await expect(page.locator(`#voice-${id}`)).toHaveCount(0);

    // Owner approves in /admin (localhost)
    await gotoAdmin(page, "/admin?kind=voice&view=pending");
    const card = page.getByRole("listitem").filter({ hasText: title });
    await card.getByRole("button", { name: "公開", exact: true }).click();
    await expect(page.getByRole("listitem").filter({ hasText: title })).toHaveCount(0);

    // Public now; like and undo (one per device)
    await gotoForm(page, "/voice?sort=new&cat=design");
    const item = page.locator(`#voice-${id}`);
    await expect(item.getByRole("heading", { name: title })).toBeVisible();
    const like = item.getByRole("button", { name: /わたしも欲しい/ });
    const tap = async () => {
      const done = page.waitForResponse((r) => r.url().endsWith("/api/voice/like"));
      await like.click();
      await done;
    };
    await tap();
    await expect(like).toHaveAttribute("aria-pressed", "true");
    await expect(like).toContainText("1");
    await tap();
    await expect(like).toHaveAttribute("aria-pressed", "false");
    await expect(like).toContainText("0");
    await tap();
    await expect(like).toContainText("1");
    await page.reload();
    await expect(page.locator(`#voice-${id}`).getByRole("button", { name: /わたしも欲しい/ })).toHaveAttribute("aria-pressed", "true");

    // Category filter
    await page.goto("/voice?cat=trouble");
    await expect(page.locator(`#voice-${id}`)).toHaveCount(0);

    // Similar ideas while typing
    await gotoForm(page, "/voice");
    await page.getByLabel("タイトル").fill(`夜でも見やすい ${tag}`);
    await expect(page.getByText("にた声がすでにあります")).toBeVisible();
    await expect(page.getByRole("link", { name: title })).toBeVisible();

    // Owner sets 完成 + a short reply -> 「みんなの声で生まれた機能」
    for (const data of [
      { kind: "voice", id, action: "stage", stage: "done" },
      { kind: "voice", id, action: "reply", reply: "ダークモードをつくりました。" },
    ]) {
      const r = await page.request.post("/api/admin/update", { headers: { Origin: baseURL! }, data });
      expect(r.ok()).toBe(true);
    }
    await page.goto("/voice");
    const bornSection = page.getByRole("region", { name: "みんなの声で生まれた機能" });
    await expect(bornSection.getByText(title)).toBeVisible();
    await expect(page.locator(`#voice-${id}`).getByText("運営より")).toBeVisible();

    // 3 reports from 3 devices -> hidden
    for (let i = 0; i < 3; i++) {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await stubTurnstile(p);
      await gotoForm(p, "/voice?sort=new&cat=design");
      const it = p.locator(`#voice-${id}`);
      await it.getByRole("button", { name: "報告する" }).click();
      await it.getByLabel("宣伝・スパム").check();
      await it.getByRole("button", { name: "報告を送る" }).click();
      await expect(it.getByText("報告しました。")).toBeVisible();
      await ctx.close();
    }
    await page.goto("/voice?sort=new&cat=design");
    await expect(page.locator(`#voice-${id}`)).toHaveCount(0);
    await gotoAdmin(page, "/admin?kind=voice&view=reported");
    await expect(page.getByRole("listitem").filter({ hasText: title })).toContainText("報告3");
  });

  test("3 posts per device per day, Turnstile required, other sites blocked, distress gets care", async ({ page, baseURL }) => {
    await stubTurnstile(page);
    await gotoForm(page, "/voice");
    const post = (token: string, title = "テストの声") =>
      page.evaluate(
        async ([t, ti]) => {
          const r = await fetch("/api/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category: "feature", title: ti, body: "テストの内容です", token: t }),
          });
          return { status: r.status, body: (await r.json()) as { error?: string } };
        },
        [token, title] as const,
      );
    expect((await post("wrong-token")).body.error).toBe("turnstile");
    for (let i = 0; i < 3; i++) {
      const r = await post("XXXX.DUMMY.TOKEN.XXXX");
      expect(r.status, JSON.stringify(r.body)).toBe(200);
    }
    const fourth = await post("XXXX.DUMMY.TOKEN.XXXX");
    expect(fourth.status, JSON.stringify(fourth.body)).toBe(429);
    expect(fourth.body.error).toBe("limit");

    const other = await page.request.post("/api/voice", {
      headers: { Origin: "https://evil.example" },
      data: { category: "feature", title: "x", body: "y", token: "XXXX.DUMMY.TOKEN.XXXX" },
    });
    expect(other.status()).toBe(403);
    expect(baseURL).toBeTruthy();

    // Someone in pain gets help lines instead of a post
    await page.getByLabel("タイトル").fill("つらい");
    await page.getByLabel("内容").fill("もう死にたいです");
    await page.getByRole("button", { name: "声を送る" }).click();
    await expect(page.getByRole("note", { name: "相談できる窓口" })).toBeVisible();
    await expect(page.getByText("0120-279-338")).toBeVisible();
  });
});
