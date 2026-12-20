import { expect, test } from "@playwright/test";
import { SITE_URL } from "../lib/site-url";
import { gotoAdmin, gotoForm, loginAdmin, stubTurnstile, uniq } from "./ugc-helpers";

// Step 4: みんなの恋の声
test.describe("みんなの恋の声", () => {
  test("SEO metadata: title, description, canonical and OG (params canonicalize to /post)", async ({ page }) => {
    await page.goto("/post?sort=popular&page=2");
    await expect(page).toHaveTitle("みんなの恋の声｜恋ことみくじ");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/post`);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "みんなの恋の声｜恋ことみくじ");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${SITE_URL}/post`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  });

  test("post -> pending -> approved -> わかる / undo -> report", async ({ page, baseURL }) => {
    await stubTurnstile(page);
    const text = `勇気を出しておはようって言えた。それだけで一日うれしかった ${uniq()}`;
    await gotoForm(page, "/post");
    await expect(page.getByRole("heading", { name: "みんなの恋の声" })).toBeVisible();

    await page.getByLabel("あなたの恋の声").fill("連絡は 090-1234-5678 まで");
    await expect(page.getByText("電話番号は書けません。")).toBeVisible();
    await page.getByLabel("あなたの恋の声").fill(text);
    const sent = page.waitForResponse((r) => r.url().endsWith("/api/post") && r.request().method() === "POST");
    await page.getByRole("button", { name: "恋の声を送る" }).click();
    const { id } = (await (await sent).json()) as { id: number };
    await expect(page.getByText("ありがとう！恋の声が届きました")).toBeVisible();
    await page.reload();
    await expect(page.getByText("あなたが書いた声")).toBeVisible();
    await expect(page.locator(`#post-${id}`)).toHaveCount(0);

    await loginAdmin(page);
    const r = await page.request.post("/api/admin/update", { headers: { Origin: baseURL! }, data: { kind: "post", id, action: "approve" } });
    expect(r.ok()).toBe(true);
    await gotoForm(page, "/post");
    const item = page.locator(`#post-${id}`);
    await expect(item).toContainText(text);
    const like = item.getByRole("button", { name: /わかる/ });
    for (const [pressed, count] of [
      ["true", "1"],
      ["false", "0"],
    ]) {
      const done = page.waitForResponse((res) => res.url().endsWith("/api/post/like"));
      await like.click();
      await done;
      await expect(like).toHaveAttribute("aria-pressed", pressed);
      await expect(like).toContainText(count);
    }
    await item.getByRole("button", { name: "報告する" }).click();
    await item.getByLabel("個人情報が書かれている").check();
    await item.getByRole("button", { name: "報告を送る" }).click();
    await expect(item.getByText("報告しました。")).toBeVisible();
  });

  test("pagination: 20 per page, pager keeps the sort, moderation purges the 60s cache", async ({ page, baseURL, browser }) => {
    // Seed 21 approved posts through the real API (3 per device per day,
    // so 7 devices), then approve them as the owner. Together with the
    // post approved above, the list spans two pages.
    const ids: number[] = [];
    for (let device = 0; device < 7; device++) {
      const ctx = await browser.newContext({ baseURL });
      for (let i = 0; i < 3; i++) {
        const res = await ctx.request.post("/api/post", {
          headers: { Origin: baseURL! },
          data: { body: `ページ送りのテスト投稿です。今日も小さな勇気を出せました ${uniq()}`, nickname: "", token: "XXXX.DUMMY.TOKEN.XXXX" },
        });
        expect(res.ok()).toBe(true);
        ids.push(((await res.json()) as { id: number }).id);
      }
      await ctx.close();
    }
    await loginAdmin(page);
    for (const id of ids) {
      const r = await page.request.post("/api/admin/update", { headers: { Origin: baseURL! }, data: { kind: "post", id, action: "approve" } });
      expect(r.ok()).toBe(true);
    }

    await page.goto("/post");
    const items = page.locator("ul[aria-label='恋の声一覧'] > li");
    await expect(items).toHaveCount(20);
    await expect(page.getByText("1ページ目")).toBeVisible();
    const page1Ids = await items.evaluateAll((els) => els.map((el) => el.id));
    await page.getByRole("link", { name: /次のページ/ }).click();
    await expect(page).toHaveURL(/\/post\?page=2$/);
    await expect(page.getByText("2ページ目")).toBeVisible();
    const page2Count = await items.count();
    expect(page2Count).toBeGreaterThanOrEqual(1);
    expect(page2Count).toBeLessThanOrEqual(20);
    const page2Ids = await items.evaluateAll((els) => els.map((el) => el.id));
    expect(page1Ids.filter((id) => page2Ids.includes(id))).toEqual([]);
    await page.getByRole("link", { name: /前のページ/ }).click();
    await expect(items).toHaveCount(20);

    // The popular sort pages too, and its pager keeps the sort
    await page.goto("/post?sort=popular");
    await expect(items).toHaveCount(20);
    await expect(page.getByRole("link", { name: /次のページ/ })).toHaveAttribute("href", "/post?sort=popular&page=2");

    // Hiding a post purges the cached list at once (no 60 s wait)
    await page.goto("/post");
    const firstId = Number((await items.first().getAttribute("id"))!.replace("post-", ""));
    const hide = await page.request.post("/api/admin/update", {
      headers: { Origin: baseURL! },
      data: { kind: "post", id: firstId, action: "hide" },
    });
    expect(hide.ok()).toBe(true);
    await page.reload();
    await expect(page.locator(`#post-${firstId}`)).toHaveCount(0);
    await expect(items).toHaveCount(20);
  });

  test("serious distress: never published, gentle support with help lines", async ({ page, baseURL }) => {
    await stubTurnstile(page);
    await gotoForm(page, "/post");
    await page.getByLabel("あなたの恋の声").fill(`ふられてしまって、もう消えたいと思ってしまう ${uniq()}`);
    await page.getByRole("button", { name: "恋の声を送る" }).click();
    const note = page.getByRole("note", { name: "相談できる窓口" });
    await expect(note).toBeVisible();
    await expect(note).toContainText("よりそいホットライン");
    await expect(note.getByRole("link", { name: "0120-279-338" })).toHaveAttribute("href", "tel:0120279338");
    await expect(page.getByText("みんなには公開せず")).toBeVisible();

    // The owner sees it as 要配慮 and cannot publish it
    await gotoAdmin(page, "/admin?kind=post&view=hidden");
    const card = page.getByRole("listitem").filter({ hasText: "もう消えたい" }).first();
    await expect(card).toContainText("要配慮");
    await expect(card.getByRole("button", { name: "公開", exact: true })).toHaveCount(0);
    const idText = (await card.locator("span").first().textContent()) ?? "";
    const id = Number(idText.replace("#", ""));
    const r = await page.request.post("/api/admin/update", { headers: { Origin: baseURL! }, data: { kind: "post", id, action: "approve" } });
    expect(r.status()).toBe(404);
  });
});
