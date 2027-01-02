import { expect, test } from "@playwright/test";
import { gotoAdmin, gotoForm, stubTurnstile, uniq } from "./ugc-helpers";

// Group D item 4: みんなの恋ことば. Submit on the /post fortune tab ->
// pending (invisible publicly) -> owner approves in /admin -> public on
// /kotoba section, own /kotoba/u<id> page, and sitemap.xml.
test.describe("user fortunes", () => {
  test("submit -> pending invisible -> admin approve -> /kotoba/u<id> + list + sitemap", async ({ page, baseURL }) => {
    const tag = uniq();
    const body = `${tag}の朝に\n笑顔をひとつ\n届けよう`;
    await stubTurnstile(page);
    await gotoForm(page, "/post?tab=fortune");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("みんなの恋ことばを投稿");
    await expect(page.getByText("送る前に読んでね（投稿ルール）")).toBeVisible();
    await page.getByLabel(/あなたの恋ことば/).fill(body);
    await page.getByText("大吉", { exact: true }).click();
    await page.getByText("片思い中", { exact: true }).click();
    await page.getByLabel(/ニックネーム/).fill("ことり好き");
    await page.getByLabel(/ルールを読んで/).check();
    await page.getByRole("button", { name: "恋ことばを送る" }).click();
    await expect(page.getByText("ありがとう！恋ことばが届きました")).toBeVisible();

    // Pending: not on /kotoba, not in sitemap, own device sees 確認中
    await page.goto("/post?tab=fortune");
    await expect(page.getByText("あなたが送った恋ことば")).toBeVisible();
    await expect(page.getByText("確認中")).toBeVisible();
    const listBefore = await (await page.request.get("/api/user-fortune")).json();
    expect(JSON.stringify(listBefore)).not.toContain(tag);
    const sitemapBefore = await (await page.request.get("/sitemap.xml")).text();
    expect(sitemapBefore).not.toContain("/kotoba/u");

    // Owner approves in the new admin tab
    await gotoAdmin(page, "/admin?tab=fortune&view=pending");
    const card = page.getByRole("listitem").filter({ hasText: tag });
    await expect(card).toBeVisible();
    await expect(card).toContainText("大吉");
    await expect(card).toContainText("片思い中");
    await card.getByRole("button", { name: "公開", exact: true }).click();
    await expect(page.getByRole("listitem").filter({ hasText: tag })).toHaveCount(0);

    // Public list API + /kotoba section + detail page + sitemap
    const list = await (await page.request.get("/api/user-fortune")).json();
    const item = list.items.find((i: { body: string }) => i.body.includes(tag));
    expect(item).toBeTruthy();
    expect(item.level).toBe("daikichi");
    expect(item.situations).toEqual(["kataomoi"]);

    await page.goto("/kotoba");
    const section = page.locator("#minna-no-kotoba");
    await expect(section.getByText(/承認済み/).first()).toBeVisible();
    await section.locator(`a[href="/kotoba/u${item.id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/kotoba/u${item.id}$`));
    await expect(page.getByText("承認済み・みんなの恋ことば")).toBeVisible();
    await expect(page.getByText(/ことり好きさんより/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "この言葉のタグ" })).toBeVisible();
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    const work = ld["@graph"].find((e: { "@type": string }) => e["@type"] === "CreativeWork");
    expect(work.genre).toBe("大吉");
    expect(work.author).toEqual({ "@type": "Person", name: "ことり好き" });

    const sitemap = await (await page.request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(`https://www.koimikujido-omikujido.com/kotoba/u${item.id}`);

    // Report with the copyright reason works; cleanup: owner deletes it
    const report = await page.request.post("/api/report", {
      headers: { Origin: baseURL! },
      data: { kind: "kotoba", id: item.id, reason: "copyright" },
    });
    expect(report.status()).toBe(200);
    await gotoAdmin(page, "/admin?tab=reported");
    const reported = page.getByRole("listitem").filter({ hasText: tag });
    await expect(reported).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await reported.getByRole("button", { name: "削除", exact: true }).click();
    await expect(page.getByRole("listitem").filter({ hasText: tag })).toHaveCount(0);
    const gone = await page.request.get(`/kotoba/u${item.id}`);
    expect(gone.status()).toBe(404);
  });

  test("API rejects URLs, over-length, duplicates and missing agreement", async ({ page, baseURL }) => {
    const post = (data: Record<string, unknown>) =>
      page.request.post("/api/user-fortune", { headers: { Origin: baseURL! }, data });
    const base = { level: "kichi", situations: [], genderSuit: "everyone", agree: true, token: "XXXX.DUMMY.TOKEN.XXXX" };

    const url = await post({ ...base, body: "見てね https://example.com の言葉です" });
    expect(url.status()).toBe(400);
    expect((await url.json()).error).toBe("url");

    const long = await post({ ...base, body: "あ".repeat(21) + "\n" + "い".repeat(20) + "\n" + "う".repeat(20) });
    expect(long.status()).toBe(400);
    expect((await long.json()).error).toBe("too_long");

    const noAgree = await post({ ...base, agree: false, body: "同意なしの言葉ですよ" });
    expect(noAgree.status()).toBe(400);

    const badLevel = await post({ ...base, level: "super", body: "レベルの違う言葉です" });
    expect(badLevel.status()).toBe(400);

    const tag = uniq();
    const ok = await post({ ...base, body: `${tag}の言葉を届けます` });
    expect(ok.status()).toBe(200);
    const dup = await post({ ...base, body: `${tag}の言葉を届けます。` });
    expect(dup.status()).toBe(400);
    expect((await dup.json()).error).toBe("duplicate");

    // Cross-origin is refused
    const cross = await page.request.post("/api/user-fortune", {
      headers: { Origin: "https://evil.example" },
      data: { ...base, body: "よそのサイトからの言葉です" },
    });
    expect(cross.status()).toBe(403);
  });

  test("existing /post tab is unchanged and footer links exist", async ({ page }) => {
    await stubTurnstile(page);
    await gotoForm(page, "/post");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("みんなの恋の声");
    await expect(page.getByLabel(/あなたの恋の声/)).toBeVisible();
    const footer = page.locator("footer");
    for (const href of ["/draw", "/history", "/post?tab=fortune", "/kotoba#minna-no-kotoba", "/tools", "/faq", "/about", "/contact", "/privacy", "/terms"]) {
      await expect(footer.locator(`a[href="${href}"]`).first(), href).toBeVisible();
    }
  });
});
