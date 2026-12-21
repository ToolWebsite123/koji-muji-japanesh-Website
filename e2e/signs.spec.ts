import { expect, test } from "@playwright/test";

// Step 6: 脈ありサインチェック — 10 questions, gentle result, nothing sent
test("脈ありサインチェック: 10 questions, back button, result with advice, no requests", async ({ page }) => {
  await page.goto("/signs");
  // Owner doc content (2026-12-20): meta, sections, JSON-LD @graph
  await expect(page).toHaveTitle("脈あり診断｜10問の脈ありサインチェック（無料・登録なし）｜恋ことみくじ");
  await expect(page.getByRole("heading", { name: "脈あり診断の結果：4つの段階" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "中学生・高校生の脈あり診断" })).toBeVisible();
  const ld = await page.evaluate(() => {
    const el = document.querySelector('script[type="application/ld+json"]');
    return el ? JSON.parse(el.textContent ?? "{}") : null;
  });
  expect(ld["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual([
    "WebApplication",
    "BreadcrumbList",
    "HowTo",
    "ItemList",
    "FAQPage",
  ]);
  expect(ld["@graph"][3].itemListElement).toHaveLength(10);
  expect(ld["@graph"][4].mainEntity).toHaveLength(9);
  const llms = await page.request.get("/llms.txt");
  expect(await llms.text()).toContain("脈あり診断（脈ありサインチェック）");
  await page.waitForFunction(() => Object.keys(document.querySelector("section")!).some((k) => k.startsWith("__react")));
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));

  await expect(page.getByText("質問 1 / 10")).toBeVisible();
  await expect(page.getByRole("button", { name: "前の質問にもどる" })).toHaveCount(0);
  // Question text is a <p> (not a heading) inside an aria-live region;
  // the page has exactly the 14 content <h2>s.
  const h2ids = await page.evaluate(() => [...document.querySelectorAll("h2")].map((h) => h.id));
  expect(h2ids).toEqual([
    "yarikata", "kekka", "myakuari-toha", "sign", "danjo", "myakunashi", "line",
    "kotsu", "ippo", "ryoomoi", "horyu", "chugakusei", "mikuji", "faq",
  ]);
  const q = page.locator("#signs-q");
  expect(await q.evaluate((el) => el.tagName)).toBe("P");
  expect(await q.evaluate((el) => el.parentElement?.getAttribute("aria-live"))).toBe("polite");
  await page.getByRole("button", { name: "はい" }).click();
  await expect(page.getByText("質問 2 / 10")).toBeVisible();
  await page.getByRole("button", { name: "前の質問にもどる" }).click();
  await expect(page.getByText("質問 1 / 10")).toBeVisible();
  // 7 yes, 3 no -> "いい空気が育っています"
  for (let i = 0; i < 10; i++) await page.getByRole("button", { name: i < 7 ? "はい" : "いいえ" }).click();
  await expect(page.getByRole("heading", { name: "いい空気が育っています" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "アドバイス" })).toBeVisible();
  expect(requests.filter((u) => !u.includes("/_next/") && !u.includes("/fonts/"))).toEqual([]);

  await page.getByRole("button", { name: "もう一度チェック" }).click();
  await expect(page.getByText("質問 1 / 10")).toBeVisible();
});

test("Phase 5: はっきりモード is off by default and changes result advice wording", async ({ page }) => {
  await page.goto("/signs");
  const toggle = page.getByLabel(/はっきりモード/);
  await expect(toggle).not.toBeChecked();
  for (let i = 0; i < 10; i++) await page.getByRole("button", { name: "いいえ" }).click();
  await expect(page.getByText("まずは笑顔のあいさつから。それだけで印象はやわらかく変わります。")).toBeVisible();
  await page.getByLabel(/はっきりモード/).check();
  await expect(page.getByText(/はっきり言うと、今はサインがほとんど見えていません/)).toBeVisible();
  await page.getByLabel(/はっきりモード/).uncheck();
  await expect(page.getByText("まずは笑顔のあいさつから。それだけで印象はやわらかく変わります。")).toBeVisible();
});
