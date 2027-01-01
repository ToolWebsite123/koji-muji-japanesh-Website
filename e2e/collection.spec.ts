import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

type F = { id: string; kikkyo: string; text: string[] };
const FORTUNES = JSON.parse(readFileSync("data/fortunes.json", "utf8")) as F[];
const SEASON = JSON.parse(readFileSync("data/season-fortunes.json", "utf8")) as F[];
const TOTAL = FORTUNES.length + SEASON.length; // 427 daily + 50 seasonal (Hook B)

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

// PRD G4: collected fortunes grid, "x/total" progress, locked cards, filters
test.describe("G4 図鑑", () => {
  test("empty collection shows unseen cards (not locked) and a draw button", async ({ page }) => {
    await page.goto("/collection");
    await expect(page.getByRole("heading", { name: "恋みくじ図鑑" })).toBeVisible();
    await expect(page.getByText(`/ ${TOTAL}`, { exact: true })).toBeVisible();
    // Cards come a page at a time (48), with a button for the rest
    await expect(page.getByText("まだ出会っていない", { exact: true })).toHaveCount(48);
    await expect(page.getByRole("button", { name: /もっと見る/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "恋みくじをひいて集める" })).toBeVisible();
  });

  test("a drawn fortune is unlocked, old history is matched, filters work", async ({ page }) => {
    // Old history entry saved before fortune ids existed (no fid)
    const old = FORTUNES.find((f) => f.kikkyo === "daikyo")!;
    await page.goto("/");
    await page.evaluate((f) => {
      localStorage.setItem(
        "koikoto:history:v1",
        JSON.stringify([{ slug: "oldoldold2", day: "2026-11-01", kikkyo: f.kikkyo, lines: f.text, taian: false }]),
      );
    }, old);

    // Draw today and open the result (the owner's result page records it)
    const res = await page.request.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } });
    const { slug } = await res.json();
    await page.goto(`/result/${slug}`);
    await expect(page.getByRole("button", { name: "刺さった" })).toBeVisible();
    // Saved on this device before we leave the page
    await page.waitForFunction((s) => localStorage.getItem("koikoto:progress:v1")?.includes(s), slug);

    await page.goto("/collection");
    const progress = page.getByRole("progressbar", { name: "図鑑の達成率" });
    await expect(progress).toBeVisible();
    // The progress card counts today's fortune + the old one (unless the same)
    await expect(page.locator('section[aria-label="集めた数"] p').first()).toContainText(/^[12] \/ 477/);

    // The old entry was matched by its text
    await expect(page.getByRole("link", { name: new RegExp(old.text[0]) })).toBeVisible();
    // Today's result links back to its page
    await expect(page.locator(`a[href="/result/${slug}"]`)).toBeVisible();

    // Filter: only 大凶 cards
    await page.getByRole("button", { name: "大凶" }).click();
    await expect(page.getByRole("button", { name: "大凶" })).toHaveAttribute("aria-pressed", "true");
    const daikyoTotal = FORTUNES.filter((f) => f.kikkyo === "daikyo").length;
    await page.getByRole("button", { name: /もっと見る/ }).click();
    await expect(page.getByRole("list", { name: "恋みくじ一覧" }).getByRole("listitem")).toHaveCount(daikyoTotal);

    // History page links to the collection
    await page.goto("/history");
    await page.getByRole("link", { name: "恋みくじ図鑑を見る" }).click();
    await expect(page).toHaveURL(/\/collection$/);
  });
});
