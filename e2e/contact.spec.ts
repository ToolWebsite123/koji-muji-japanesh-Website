import { expect, test } from "@playwright/test";

// Step 13: お問い合わせ form with bad and good input
test("contact form: errors for bad input, success for good input, help lines for distress", async ({ page }) => {
  await page.goto("/contact");
  await page.waitForFunction(() => Object.keys(document.querySelector("form")!).some((k) => k.startsWith("__react")));

  // empty -> message + agree errors, focus on the message box
  await page.getByRole("button", { name: "送信する" }).click();
  await expect(page.locator("#contact-message-error")).toContainText("10文字以上");
  await expect(page.locator("#contact-agree-error")).toContainText("同意が必要");
  await expect(page.locator("#contact-message")).toBeFocused();

  // bad email
  await page.locator("#contact-message").fill("使いかたについて質問があります。");
  await page.locator("#contact-email").fill("not-an-email");
  await page.locator("#contact-agree").check();
  await page.getByRole("button", { name: "送信する" }).click();
  await expect(page.locator("#contact-email-error")).toContainText("形式");
  await expect(page.locator("#contact-email")).toHaveAttribute("aria-invalid", "true");

  // good input (email optional)
  await page.locator("#contact-email").fill("");
  await page.getByRole("button", { name: "送信する" }).click();
  await expect(page.getByText("送信しました。ありがとうございます。")).toBeVisible();

  // distress words -> gentle help lines after sending
  await page.goto("/contact");
  await page.waitForFunction(() => Object.keys(document.querySelector("form")!).some((k) => k.startsWith("__react")));
  await page.locator("#contact-message").fill("もう死にたいと思ってしまう日があります。");
  await page.locator("#contact-agree").check();
  await page.getByRole("button", { name: "送信する" }).click();
  await expect(page.getByRole("note", { name: "相談できる窓口" })).toBeVisible();
});
