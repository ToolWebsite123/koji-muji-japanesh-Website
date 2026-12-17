import { expect, test } from "@playwright/test";

// ふたりみくじ: owner makes a 24-hour link, another browser sees the same
// result with the nickname hidden; unknown/expired links show a kind message.
test("ふたりみくじ: 24h link shows the same result, nickname hidden", async ({ page, browser }) => {
  await page.goto("/");
  const accept = page.getByRole("button", { name: "同意する" });
  if (await accept.isVisible()) await accept.click();
  await page.goto("/draw");
  await page.locator("#nickname").fill("ゆい");
  await page.locator('label[for="honorific-chan"]').click();
  await page.locator('label[for="status-kataomoi"]').click();
  await page.locator('label[for="motion-off"]').check();
  await page.getByRole("button", { name: "この内容でみくじをひく" }).click();
  await page.waitForURL("**/result/*");
  const kikkyo = await page.locator("#kikkyo").textContent();

  await page.getByRole("button", { name: "24時間リンクを作る" }).click();
  const pairUrl = await page.getByTestId("pair-url").textContent();
  expect(pairUrl).toMatch(/\/pair\/[A-Za-z0-9_-]{43}$/);
  expect(pairUrl).not.toContain("ゆい");

  // A different browser (the partner) opens the link
  const partner = await browser.newContext();
  const partnerPage = await partner.newPage();
  await partnerPage.goto(pairUrl!);
  await expect(partnerPage.getByRole("heading", { level: 1 })).toHaveText("To.あなた");
  await expect(partnerPage.locator("#kikkyo")).toHaveText(kikkyo!);
  await expect(partnerPage.locator("main")).not.toContainText("ゆいちゃん");
  await expect(partnerPage.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await partner.close();
});

test("ふたりみくじ: unknown link shows the expired message, API refuses non-owners", async ({ page, request, baseURL }) => {
  await page.goto(`/pair/${"a".repeat(43)}`);
  await expect(page.getByRole("heading", { name: "このリンクは開けなくなりました" })).toBeVisible();
  await expect(page.getByText("24時間で期限が切れます")).toBeVisible();

  const res = await request.post("/api/pair", {
    headers: { Origin: baseURL! },
    data: { slug: "aaaaaaaaaa" },
  });
  expect(res.status()).toBe(403);
});
