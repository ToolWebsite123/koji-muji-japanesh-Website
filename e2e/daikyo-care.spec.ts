import { expect, request as pwRequest, test } from "@playwright/test";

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

// A 大凶 / 末吉 result gets a kind note, breathing reset and one おまもりの言葉; other results don't
test("low-result care: kind message + breathing + おまもりの言葉, stable on reload, not on other levels", async ({ page, baseURL }) => {
  // Draw as new devices until both a 大凶 and a non-大凶 result exist (大凶 is 7%, on 大安 2%)
  test.setTimeout(180_000);
  const found: Record<string, string> = {};
  for (let i = 0; i < 500 && !(found.daikyo && found.suekichi && found.other); i++) {
    const ctx = await pwRequest.newContext({ baseURL });
    const res = await ctx.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } });
    const d = (await res.json()) as { slug: string; kikkyo: string };
    found[d.kikkyo === "daikyo" || d.kikkyo === "suekichi" ? d.kikkyo : "other"] ??= d.slug;
    await ctx.dispose();
  }
  expect(found.daikyo, "no 大凶 in 500 draws").toBeTruthy();

  await page.goto(`/result/${found.daikyo}`);
  await expect(page.locator("#kikkyo")).toHaveText("大凶");
  // Step 8: every result has 解説 and 次の一歩
  await expect(page.getByRole("region", { name: "この言葉の意味" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "次の一歩" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "大凶は、ここから上がっていくしるし" })).toBeVisible();
  await expect(page.getByText("ことりと深呼吸")).toBeVisible();
  await expect(page.getByRole("link", { name: /まもろうよ こころ/ })).toBeVisible();
  const words = page.locator("figure blockquote");
  await expect(page.getByText("おまもりの言葉", { exact: true })).toBeVisible();
  const first = await words.textContent();
  expect(first?.length).toBeGreaterThan(5);
  await page.reload();
  await expect(words).toHaveText(first!);

  if (found.suekichi) {
    await page.goto(`/result/${found.suekichi}`);
    await expect(page.getByRole("heading", { name: "末吉は、小さな幸せが芽を出すしるし" })).toBeVisible();
    await expect(page.getByText("ことりと深呼吸")).toBeVisible();
  }

  if (found.other) {
    await page.goto(`/result/${found.other}`);
    await expect(page.getByText("おまもりの言葉", { exact: true })).toHaveCount(0);
  }
});
