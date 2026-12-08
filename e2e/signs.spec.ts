import { expect, test } from "@playwright/test";

// Step 6: 脈ありサインチェック — 10 questions, gentle result, nothing sent
test("脈ありサインチェック: 10 questions, back button, result with advice, no requests", async ({ page }) => {
  await page.goto("/signs");
  await page.waitForFunction(() => Object.keys(document.querySelector("section")!).some((k) => k.startsWith("__react")));
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));

  await expect(page.getByText("質問 1 / 10")).toBeVisible();
  await page.getByRole("button", { name: "はい" }).click();
  await expect(page.getByText("質問 2 / 10")).toBeVisible();
  await page.getByRole("button", { name: "ひとつ前に戻る" }).click();
  await expect(page.getByText("質問 1 / 10")).toBeVisible();
  // 7 yes, 3 no -> "いい空気が育っています"
  for (let i = 0; i < 10; i++) await page.getByRole("button", { name: i < 7 ? "はい" : "いいえ" }).click();
  await expect(page.getByRole("heading", { name: "いい空気が育っています" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "アドバイス" })).toBeVisible();
  expect(requests.filter((u) => !u.includes("/_next/") && !u.includes("/fonts/"))).toEqual([]);

  await page.getByRole("button", { name: "もう一度チェック" }).click();
  await expect(page.getByText("質問 1 / 10")).toBeVisible();
});
