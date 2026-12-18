import { expect, test } from "@playwright/test";
import { gotoAdmin, gotoForm, loginAdmin, stubTurnstile, uniq } from "./ugc-helpers";

// Step 4: みんなの恋の声
test.describe("みんなの恋の声", () => {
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
