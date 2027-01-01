import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

// Flatten window.dataLayer items into plain arrays so assertions are readable
async function getDataLayerEvents(page: Page) {
  return page.evaluate(() =>
    (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>)),
  );
}

async function hasEvent(page: Page, name: string, match?: Record<string, unknown>) {
  const entries = await getDataLayerEvents(page);
  return entries.some((args) => {
    if (args[0] !== "event" || args[1] !== name) return false;
    if (!match) return true;
    const params = (args[2] ?? {}) as Record<string, unknown>;
    return Object.entries(match).every(([k, v]) => params[k] === v);
  });
}

test.describe("F5/F6 result page buttons, share links, images & reactions", () => {
  test("complete draw flow -> reactions -> LINE/X share -> story & wallpaper downloads -> OGP -> non-owner protection", async ({
    page,
    browser,
  }) => {
    // 1. Start from Home and accept consent
    await page.goto("/");
    const acceptBtn = page.getByRole("button", { name: "同意する" });
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();
    expect(await hasEvent(page, "ad_consent", { choice: "accepted" })).toBe(true);

    // 2. Navigate to /draw via CTA
    await page.getByRole("link", { name: "恋みくじをひく" }).click();
    await page.waitForURL("**/draw");
    expect(await hasEvent(page, "draw_start", { source: "home" })).toBe(true);

    // 3. Fill DrawForm and submit (disable animation wait for fast deterministic test)
    await page.locator("#nickname").fill("ゆい");
    await page.locator('label[for="honorific-chan"]').click();
    await page.locator('label[for="relation-classmate"]').click();
    await page.locator('label[for="status-kataomoi"]').click();
    await page.locator('label[for="motion-off"]').check();

    await page.getByRole("button", { name: "この内容でみくじをひく" }).click();
    await page.waitForURL("**/result/*");

    const url = page.url();
    const slug = url.split("/result/")[1]?.split(/[?#]/)[0] ?? "";
    expect(slug).toMatch(/^[a-z0-9]{10}$/);

    // Check draw_complete event fired on owner view
    await expect.poll(() => hasEvent(page, "draw_complete")).toBe(true);

    // 4. Verify result header, noindex meta, and OGP PNG image
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("To.ゆいちゃん");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
    // og:image is absolute on SITE_URL (canonical domain); the same path is
    // served by this host, which is what we fetch here
    expect(ogImage).toMatch(/^https:\/\/koimikujido-omikujido\.com\/og\/.+\.png$/);
    const ogRes = await page.request.get(new URL(ogImage!).pathname);
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()["content-type"]).toContain("image/png");
    const ogBuf = await ogRes.body();
    expect(ogBuf.subarray(0, 4).toString("hex")).toBe("89504e47");

    // 5. この言葉の意味 is open by default; it can be folded and opened again (tracked)
    const kaisetsuBtn = page.getByRole("button", { name: "この言葉の意味" });
    await expect(kaisetsuBtn).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#kaisetsu-panel")).toContainText("占いは楽しむためのものです");
    await kaisetsuBtn.click();
    await expect(kaisetsuBtn).toHaveAttribute("aria-expanded", "false");
    await kaisetsuBtn.click();
    await expect(kaisetsuBtn).toHaveAttribute("aria-expanded", "true");
    expect(await hasEvent(page, "kaisetsu_open")).toBe(true);

    // 6. Verify F5 reactions save to D1 and survive reload
    const hitBtn = page.getByRole("button", { name: "刺さった" });
    const missBtn = page.getByRole("button", { name: "ピンとこない" });

    const [hitRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/reaction") && r.request().method() === "POST"),
      hitBtn.click(),
    ]);
    expect(hitRes.status()).toBe(200);
    await expect(hitBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("届いてよかった。明日もまた会いにきてね。")).toBeVisible();
    // Aggregate count is real: this fresh fortune starts at 0, one press = 1
    await expect(page.getByText("この言葉に「刺さった」は1人")).toBeVisible();
    expect(await hasEvent(page, "reaction", { value: "hit" })).toBe(true);

    await page.reload();
    await expect(page.getByRole("button", { name: "刺さった" })).toHaveAttribute("aria-pressed", "true");

    const [missRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/reaction") && r.request().method() === "POST"),
      missBtn.click(),
    ]);
    expect(missRes.status()).toBe(200);
    await expect(missBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("教えてくれてありがとう。もっと届く言葉を考えます。")).toBeVisible();
    // Changing your mind moves the total back instead of inflating it
    await expect(page.getByText("この言葉に「刺さった」は0人")).toBeVisible();

    await page.reload();
    await expect(page.getByRole("button", { name: "ピンとこない" })).toHaveAttribute("aria-pressed", "true");

    // 7. Verify F6 LINE & X share buttons
    const lineLink = page.getByRole("link", { name: "LINEで送る" });
    const xLink = page.getByRole("link", { name: "Xでポスト" });

    const lineHref = await lineLink.getAttribute("href");
    const xHref = await xLink.getAttribute("href");
    expect(lineHref).toMatch(/^https:\/\/social-plugins\.line\.me\/lineit\/share\?/);
    expect(lineHref).toContain(encodeURIComponent(`/result/${slug}`));
    expect(xHref).toMatch(/^https:\/\/x\.com\/intent\/post\?/);
    expect(xHref).toContain(encodeURIComponent(`/result/${slug}`));
    expect(xHref).toContain(encodeURIComponent("恋ことみくじ"));

    // Click LINE & X share buttons without actually staying on external tabs
    const [linePopup] = await Promise.all([page.waitForEvent("popup"), lineLink.click()]);
    await linePopup.close();
    const [xPopup] = await Promise.all([page.waitForEvent("popup"), xLink.click()]);
    await xPopup.close();
    expect(await hasEvent(page, "share_click", { channel: "line" })).toBe(true);
    expect(await hasEvent(page, "share_click", { channel: "x" })).toBe(true);

    // Privacy options: nickname hidden by default, date shown by default
    await expect(page.getByLabel("日付を入れる")).toBeChecked();
    const hideNameBox = page.getByLabel("ニックネームを隠す");
    if ((await hideNameBox.count()) > 0) await expect(hideNameBox).toBeChecked();

    // 8. Verify F6 Story image (1080x1920 PNG) + download
    await page.getByRole("button", { name: "ストーリー画像" }).click();
    const storyDialog = page.getByRole("dialog", { name: "ストーリー用の画像" });
    await expect(storyDialog).toBeVisible();
    const storyImg = storyDialog.locator("img");
    await expect.poll(async () =>
      storyImg.evaluate((el: HTMLImageElement) => ({
        complete: el.complete,
        w: el.naturalWidth,
        h: el.naturalHeight,
      })),
    ).toEqual({ complete: true, w: 1080, h: 1920 });
    expect(await hasEvent(page, "share_click", { channel: "insta" })).toBe(true);

    const [storyDownload] = await Promise.all([
      page.waitForEvent("download"),
      storyDialog.getByRole("link", { name: "ダウンロード" }).click(),
    ]);
    expect(storyDownload.suggestedFilename()).toBe("koikoto-mikuji-story.png");
    const storyPath = await storyDownload.path();
    expect(storyPath).toBeTruthy();
    const storyBytes = readFileSync(storyPath!);
    expect(storyBytes.length).toBeGreaterThan(10_000);
    expect(storyBytes.subarray(0, 4).toString("hex")).toBe("89504e47");
    expect(await hasEvent(page, "share_click", { channel: "download" })).toBe(true);

    await storyDialog.getByRole("button", { name: "閉じる" }).click();
    await expect(storyDialog).toBeHidden();

    // 9. Verify F6 Wallpaper image (1080x1920 PNG) + download.
    // Pick the 恋文 design first (夜空 is the default), nickname stays hidden.
    await expect(page.getByLabel("夜空")).toBeChecked();
    await page.getByLabel("恋文", { exact: true }).click();
    await expect(page.getByLabel("恋文", { exact: true })).toBeChecked();
    await page.getByRole("button", { name: "待ち受け画像" }).click();
    const wallDialog = page.getByRole("dialog", { name: "待ち受け画像" });
    await expect(wallDialog).toBeVisible();
    const wallImg = wallDialog.locator("img");
    await expect.poll(async () =>
      wallImg.evaluate((el: HTMLImageElement) => ({
        complete: el.complete,
        w: el.naturalWidth,
        h: el.naturalHeight,
      })),
    ).toEqual({ complete: true, w: 1080, h: 1920 });

    const [wallDownload] = await Promise.all([
      page.waitForEvent("download"),
      wallDialog.getByRole("link", { name: "ダウンロード" }).click(),
    ]);
    expect(wallDownload.suggestedFilename()).toBe("koikoto-mikuji-wallpaper.png");
    const wallPath = await wallDownload.path();
    expect(wallPath).toBeTruthy();
    const wallBytes = readFileSync(wallPath!);
    expect(wallBytes.length).toBeGreaterThan(10_000);
    expect(wallBytes.subarray(0, 4).toString("hex")).toBe("89504e47");
    expect(await hasEvent(page, "wallpaper_download", { template: "letter" })).toBe(true);

    await wallDialog.getByRole("button", { name: "閉じる" }).click();
    await expect(wallDialog).toBeHidden();

    // 10. Non-owner context: sees CTA, cannot see reactions/share, gets 403 on reaction API
    const visitor = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const visitorPage = await visitor.newPage();
    await visitorPage.goto(`/result/${slug}`);
    await expect(visitorPage.getByRole("link", { name: "自分もひいてみる" })).toBeVisible();
    await expect(visitorPage.getByRole("button", { name: "刺さった" })).toHaveCount(0);
    await expect(visitorPage.getByRole("link", { name: "LINEで送る" })).toHaveCount(0);

    const forbidRes = await visitorPage.request.post("/api/reaction", {
      data: { slug, value: "hit" },
      headers: { Origin: new URL(visitorPage.url()).origin },
    });
    expect(forbidRes.status()).toBe(403);
    await visitor.close();
  });

  test("blur mode hides nickname and status on result screen and story image still works", async ({
    page,
  }) => {
    await page.goto("/draw");
    await page.locator("#nickname").fill("ひみつテスト");
    await page.locator('label[for="status-kataomoi"]').click();
    await page.locator('label[for="blur"]').check();
    await page.locator('label[for="motion-off"]').check();

    await page.getByRole("button", { name: "この内容でみくじをひく" }).click();
    await page.waitForURL("**/result/*");

    const html = await page.content();
    expect(html).not.toContain("ひみつテスト");
    expect(html).not.toContain("片思い中");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("To.");

    await page.getByRole("button", { name: "ストーリー画像" }).click();
    const storyDialog = page.getByRole("dialog", { name: "ストーリー用の画像" });
    await expect(storyDialog).toBeVisible();
    const storyImg = storyDialog.locator("img");
    await expect.poll(async () =>
      storyImg.evaluate((el: HTMLImageElement) => ({
        w: el.naturalWidth,
        h: el.naturalHeight,
      })),
    ).toEqual({ w: 1080, h: 1920 });
  });
});

