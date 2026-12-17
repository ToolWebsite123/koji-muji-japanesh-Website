import { expect, test } from "@playwright/test";
import { hydrated } from "./ugc-helpers";

const PROFILE = {
  nickname: "",
  honorific: "secret",
  gender: "secret",
  targetGender: "secret",
  lifeStage: "secret",
  relation: "secret",
  status: "secret",
  blur: false,
};

// PRD G6: one line + mood per fortune, monthly mood graph, private (device only)
test.describe("G6 恋日記", () => {
  test("save a mood and note on the result page and see it in /diary", async ({ page }) => {
    await page.goto("/");
    const { slug } = await (await page.request.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } })).json();
    await page.goto(`/result/${slug}`);

    await hydrated(page, "main form button");

    const form = page.getByRole("form", { name: "今日の恋日記" });
    const save = form.getByRole("button", { name: "日記に残す" });
    await expect(save).toBeDisabled(); // a mood is required
    await form.getByRole("button", { name: "うれしい" }).click();
    await form.getByLabel(/ひとことメモ/).fill("自分からおはようを送れた");

    // Nothing is sent to the server when saving
    const requests: string[] = [];
    page.on("request", (r) => requests.push(r.url()));
    await save.click();
    await expect(form.getByRole("button", { name: "保存しました" })).toBeVisible();
    expect(requests.filter((u) => u.includes("/api/"))).toEqual([]);

    // Kept after reload
    await page.reload();
    await expect(page.getByRole("form", { name: "今日の恋日記" }).getByLabel(/ひとことメモ/)).toHaveValue(
      "自分からおはようを送れた",
    );

    await page.getByRole("link", { name: "恋日記を見る" }).click();
    await expect(page).toHaveURL(/\/diary$/);
    const graph = page.getByRole("region", { name: "今月の気持ち" });
    await expect(graph).toContainText("1日");
    const list = page.getByRole("list", { name: "この月の日記" });
    await expect(list).toContainText("自分からおはようを送れた");
    await expect(list.getByRole("link", { name: "その日の恋みくじ" })).toHaveAttribute("href", `/result/${slug}`);

    // Previous month is empty; next month is not reachable from the current month
    await expect(page.getByRole("button", { name: "次の月" })).toBeDisabled();
    await page.getByRole("button", { name: "前の月" }).click();
    await expect(page.getByText("この月の日記はまだありません。")).toBeVisible();
    await page.getByRole("button", { name: "次の月" }).click();

    // Delete
    page.once("dialog", (d) => d.accept());
    await list.getByRole("button", { name: "消す" }).click();
    await expect(page.getByText("この月の日記はまだありません。")).toBeVisible();
  });
});
