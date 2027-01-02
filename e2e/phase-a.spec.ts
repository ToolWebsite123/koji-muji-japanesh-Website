import { expect, test } from "@playwright/test";

// Phase A (2027-01-01): real aggregate stats + 大大吉 left, お知らせ,
// 遠距離恋愛 page + worry theme, 血液型相性, seasonal collection.

test.describe("Phase A", () => {
  test("stats API returns real aggregate shape, home shows it", async ({ page, request }) => {
    const res = await request.get("/api/stats/today");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.draws).toBe("number");
    expect(typeof body.monthDraws).toBe("number");
    expect(body.monthDraws).toBeGreaterThanOrEqual(body.draws);
    expect(Object.keys(body.todayByKikkyo)).toHaveLength(7);
    expect(Object.keys(body.monthByKikkyo)).toHaveLength(7);
    if (body.specialDay) {
      expect(body.daidaikichiLeft).toBeGreaterThanOrEqual(0);
      expect(body.daidaikichiLeft).toBeLessThanOrEqual(3);
    } else {
      expect(body.daidaikichiLeft).toBeNull();
    }
    // No personal fields ever
    expect(JSON.stringify(body)).not.toContain("nickname");

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "みんなの今日の結果" })).toBeVisible();
    await expect(page.getByText("今日ひかれた恋みくじ")).toBeVisible();
    await expect(page.getByText(/今月は合計/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "お知らせ" })).toBeVisible();
  });

  test("news page lists updates, linked from footer", async ({ page }) => {
    await page.goto("/news");
    await expect(page.getByRole("heading", { name: "お知らせ", exact: true })).toBeVisible();
    await expect(page.getByText("遠距離恋愛占いと血液型相性を追加しました")).toBeVisible();
    await page.goto("/");
    await expect(page.locator('footer a[href="/news"]')).toBeVisible();
  });

  test("enkyori tool page + worry guide, draw preselected", async ({ page }) => {
    await page.goto("/enkyori");
    await expect(page.getByRole("heading", { name: /遠距離恋愛占い/, level: 1 })).toBeVisible();
    await expect(page.locator('a[href="/draw?status=enkyori"]')).toBeVisible();
    await expect(page.locator('a[href="/worry/enkyori"]').first()).toBeVisible();
    await page.goto("/worry/enkyori");
    await expect(page.getByRole("heading", { name: "遠距離恋愛中のあなたへ" })).toBeVisible();
    await expect(page.locator('a[href="/enkyori"]').first()).toBeVisible();
  });

  test("ketsueki: pick two types, result shows, nothing sent", async ({ page }) => {
    const sent: string[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST") sent.push(r.url());
    });
    await page.goto("/ketsueki");
    await expect(page.getByRole("heading", { name: /血液型相性/, level: 1 })).toBeVisible();
    await page.getByLabel("あなたの血液型").getByRole("button", { name: "A型" }).click();
    await page.getByLabel("相手の血液型").getByRole("button", { name: "O型" }).click();
    await expect(page.getByText("支え合えるあたたかいペア", { exact: true })).toBeVisible();
    await expect(page.getByText(/血液型で性格や相性が決まるわけではありません/).first()).toBeVisible();
    expect(sent).toEqual([]);
  });

  test("seasonal messages are in the collection catalog (477 total)", async ({ page }) => {
    await page.goto("/collection");
    await expect(page.getByText("/ 477", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "季節限定" }).click();
    await expect(page.getByText("まだ出会っていない").first()).toBeVisible();
  });

  test("new pages in sitemap and llms.txt", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/enkyori", "/ketsueki", "/news", "/worry/enkyori"]) {
      expect(xml).toContain(`https://www.koimikujido-omikujido.com${path}</loc>`);
    }
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toContain("/enkyori");
    expect(llms).toContain("/ketsueki");
    expect(llms).toContain("/news");
  });
});
