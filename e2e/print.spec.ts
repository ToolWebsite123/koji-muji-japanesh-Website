import { expect, test } from "@playwright/test";

// 印刷できる恋みくじ: 10–100 slips, 9 per A4 page, same link = same slips, print dialog, no login.
// Slips are fetched from /api/print only when a sheet is made (Step 4 speed):
// a plain /print ships no slips, a link with ?n= / ?s= opens with its sheets.
test("印刷できる恋みくじ: choose a count, A4 pages, same seed same slips, print", async ({ page }) => {
  await page.goto("/print?n=10&s=99");
  await expect(page.getByRole("heading", { level: 1, name: "印刷できる恋みくじ" })).toBeVisible();
  await expect(page.locator(".print-slip")).toHaveCount(10);
  await expect(page.locator(".print-sheet")).toHaveCount(2);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const first = await page.locator(".print-slip").first().textContent();
  await page.reload();
  await expect(page.locator(".print-slip").first()).toHaveText(first!);

  await page.getByLabel(/枚数/).fill("100");
  await page.getByRole("button", { name: "この枚数でつくる" }).click();
  // The seed joins the address, so this exact set can be reloaded/shared
  await expect(page).toHaveURL(/\/print\?n=100&s=\d+$/);
  await expect(page.locator(".print-slip")).toHaveCount(100);
  await expect(page.locator(".print-sheet")).toHaveCount(12);

  // too few / too many are kept in range
  await page.goto("/print?n=3");
  await expect(page.locator(".print-slip")).toHaveCount(10);
  await page.goto("/print?n=500");
  await expect(page.locator(".print-slip")).toHaveCount(100);

  await page.goto("/print?n=10&s=99");
  await expect(page.locator(".print-slip")).toHaveCount(10);
  await page.evaluate(() => {
    (window as unknown as { printed: number }).printed = 0;
    window.print = () => {
      (window as unknown as { printed: number }).printed++;
    };
  });
  await page.getByRole("button", { name: /印刷する/ }).click();
  expect(await page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);

  // print media: only the sheets, each one A4
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(page.getByRole("contentinfo")).toBeHidden();
  const box = await page.locator(".print-sheet").first().boundingBox();
  expect(Math.round(box!.width / box!.height * 1000)).toBe(Math.round((210 / 297) * 1000));
});

test("/print without a query is indexable and loads slips only on generate", async ({ page }) => {
  await page.goto("/print");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  // No slips in the first HTML: the preview waits for 「この枚数でつくる」
  await expect(page.locator(".print-slip")).toHaveCount(0);
  await expect(page.getByText("ここに印刷プレビューが出ます")).toBeVisible();
  await expect(page.getByRole("button", { name: /印刷する/ })).toBeDisabled();

  await page.getByRole("button", { name: "この枚数でつくる" }).click();
  await expect(page.locator(".print-slip")).toHaveCount(30);
  await expect(page).toHaveURL(/\/print\?n=30&s=\d+$/);
  await expect(page.getByRole("button", { name: /印刷する/ })).toBeEnabled();
  const seedBefore = new URL(page.url()).searchParams.get("s");

  await page.getByRole("button", { name: "別の言葉にする" }).click();
  await expect(page.locator(".print-slip")).toHaveCount(30);
  await expect
    .poll(() => new URL(page.url()).searchParams.get("s"))
    .not.toBe(seedBefore);
});

test("/print: a failed slips fetch shows a kind error and retry works", async ({ page }) => {
  await page.route("**/api/print**", (route) => route.abort());
  await page.goto("/print?n=10&s=99");
  await expect(page.getByText("言葉を読みこめませんでした")).toBeVisible();
  await expect(page.locator(".print-slip")).toHaveCount(0);
  await page.unroute("**/api/print**");
  await page.getByRole("button", { name: "もう一度ためす" }).click();
  await expect(page.locator(".print-slip")).toHaveCount(10);
});

test("/print without JavaScript explains what to do", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/print");
  // Locators need page JavaScript, so check the served HTML itself
  expect(await page.content()).toContain("JavaScriptをオンにしてください");
  await context.close();
});
