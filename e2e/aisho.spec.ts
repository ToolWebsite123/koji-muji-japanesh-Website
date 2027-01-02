import { expect, test } from "@playwright/test";

// Step 5: ふたり相性みくじ — names stay on the device, same pair = same result all day
test("ふたり相性みくじ: result with 解説 + 次の一歩, same result for the pair, image, names never sent", async ({ page }) => {
  const sentBodies: string[] = [];
  page.on("request", (r) => sentBodies.push(`${r.url()} ${r.postData() ?? ""}`));

  await page.goto("/aisho");
  await expect(page.getByRole("heading", { name: "相性占い ふたり相性みくじ", exact: true })).toBeVisible();
  // React must be running before typing
  await page.waitForFunction(() => document.querySelector("form") && Object.keys(document.querySelector("form")!).some((k) => k.startsWith("__react")));

  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(page.getByText("ニックネームを入れてね。").first()).toBeVisible();

  await page.getByLabel("あなたのニックネーム").fill("みずき");
  await page.getByLabel("相手のニックネーム").fill("そうた");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  const rank = page.locator("#aisho-rank");
  await expect(rank).toHaveText(/^(大吉|中吉|吉|小吉|末吉)$/);
  const first = await rank.textContent();
  const title = await page.locator("#aisho-result h2").textContent();
  await expect(page.getByRole("heading", { name: "解説" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "次の一歩" })).toBeVisible();

  // Image
  await page.getByRole("button", { name: "シェア用の画像を作る" }).click();
  const dialog = page.getByRole("dialog", { name: "相性みくじの画像" });
  await expect(dialog.getByRole("img")).toBeVisible();
  await dialog.getByRole("button", { name: "閉じる" }).click();

  // Names are remembered on this device; swapped order gives the same result
  await page.reload();
  await expect(page.getByLabel("あなたのニックネーム")).toHaveValue("みずき");
  await page.getByLabel("あなたのニックネーム").fill("ソウタ");
  await page.getByLabel("相手のニックネーム").fill("ミズキ");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(rank).toHaveText(first!);
  await expect(page.locator("#aisho-result h2")).toHaveText(title!);

  // Forget the names
  await page.getByRole("button", { name: "名前と生年月日を消す" }).click();
  await expect(page.getByLabel("あなたのニックネーム")).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("koikoto:aisho:v1"))).toBeNull();

  // Nothing with the names ever left the browser
  const leaked = sentBodies.filter((s) => /みずき|そうた|ソウタ|ミズキ|%E3%81%BF%E3%81%9A%E3%81%8D/.test(s));
  expect(leaked).toEqual([]);
});

// Step 3: optional birthdays — device only, change the result, never sent or shared
test("ふたり相性みくじ: birthdays stay on the device, shape the result, validation in Japanese", async ({ page }) => {
  const sentBodies: string[] = [];
  page.on("request", (r) => sentBodies.push(`${r.url()} ${r.postData() ?? ""}`));

  await page.goto("/aisho");
  await page.waitForFunction(() => document.querySelector("form") && Object.keys(document.querySelector("form")!).some((k) => k.startsWith("__react")));
  await expect(page.getByText(/名前と生年月日はこの端末の中だけに保存され、サーバーには送られません。シェア画像にも入りません。/)).toBeVisible();

  await page.getByLabel("あなたのニックネーム").fill("さくら");
  await page.getByLabel("あなたの生年月日（任意）").fill("2008-04-03");
  await page.getByLabel("相手のニックネーム").fill("はると");
  await page.getByLabel("相手の生年月日（任意）").fill("2007-11-20");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();

  const rank = page.locator("#aisho-rank");
  await expect(rank).toHaveText(/^(大吉|中吉|吉|小吉|末吉)$/);
  const firstRank = await rank.textContent();
  const firstTitle = await page.locator("#aisho-result h2").textContent();
  // Own screen only: month/day + season, the season-pair line, three rhythm axes
  await expect(page.getByText("さくら：4月3日生まれ（春）")).toBeVisible();
  await expect(page.getByText("はると：11月20日生まれ（秋）")).toBeVisible();
  await expect(page.getByText(/春と秋のふたり/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "ふたりのリズム" })).toBeVisible();
  for (const label of ["会話のテンポ", "気持ちの伝え方", "一緒にいる時間"]) {
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }
  await expect(page.getByText("生年月日は画像に入りません。").first()).toBeVisible();

  // Share image: no birthday text anywhere in the dialog
  await page.getByRole("button", { name: "シェア用の画像を作る" }).click();
  const dialog = page.getByRole("dialog", { name: "相性みくじの画像" });
  await expect(dialog.getByRole("img")).toBeVisible();
  expect(await dialog.textContent()).not.toMatch(/4月3日|11月20日|2008|2007/);
  await dialog.getByRole("button", { name: "閉じる" }).click();

  // Reload: names and birthdays come back from localStorage, same result again
  await page.reload();
  await page.waitForFunction(() => document.querySelector("form") && Object.keys(document.querySelector("form")!).some((k) => k.startsWith("__react")));
  await expect(page.getByLabel("あなたのニックネーム")).toHaveValue("さくら");
  await expect(page.getByLabel("あなたの生年月日（任意）")).toHaveValue("2008-04-03");
  await expect(page.getByLabel("相手の生年月日（任意）")).toHaveValue("2007-11-20");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(rank).toHaveText(firstRank!);
  await expect(page.locator("#aisho-result h2")).toHaveText(firstTitle!);

  // Validation: future and far-past dates get a Japanese error, no crash, no result
  await page.getByRole("button", { name: "別のふたりで占う" }).click();
  await page.getByLabel("あなたの生年月日（任意）").fill("2999-01-01");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(page.getByText("未来の日付は入れられません。生年月日を確認してね。")).toBeVisible();
  await page.getByLabel("あなたの生年月日（任意）").fill("1800-01-01");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(page.getByText("その日付は古すぎるみたい。生年月日を確認してね。")).toBeVisible();

  // One birthday only is fine too
  await page.getByLabel("あなたの生年月日（任意）").fill("2008-04-03");
  await page.getByLabel("相手の生年月日（任意）").fill("");
  await page.getByRole("button", { name: "相性みくじをひく" }).click();
  await expect(rank).toHaveText(/^(大吉|中吉|吉|小吉|末吉)$/);
  await expect(page.getByRole("heading", { name: "ふたりのリズム" })).toBeVisible();
  await expect(page.getByText("さくら：4月3日生まれ（春）")).toBeVisible();

  // Forget clears names and birthdays from the device
  await page.getByRole("button", { name: "名前と生年月日を消す" }).click();
  await expect(page.getByLabel("あなたのニックネーム")).toHaveValue("");
  await expect(page.getByLabel("あなたの生年月日（任意）")).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("koikoto:aisho:v1"))).toBeNull();

  // The birthdays never left the browser
  const leaked = sentBodies.filter((s) => /2008-04-03|2007-11-20|2008%2F04%2F03|2007%2F11%2F20/.test(s));
  expect(leaked).toEqual([]);
});

// Owner doc (2026-12-20): new body, meta, JSON-LD @graph, llms.txt line
test("ふたり相性みくじ: owner content, meta and JSON-LD @graph", async ({ page }) => {
  await page.goto("/aisho");
  await expect(page).toHaveTitle("相性占い｜ニックネームで無料の恋愛相性診断（生年月日は任意）｜恋ことみくじ");
  for (const h of ["相性占いとは？", "生年月日でわかる相性", "名前だけでも相性占いできる？", "ほかの相性診断とのちがい", "ふたり相性みくじの引き方", "結果の見かた", "相性占いは当たる？", "相性が悪いと出たら", "生年月日を入れても大丈夫？", "恋ことみくじのほかの占い", "よくある質問"]) {
    await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
  }
  const graph = await page.evaluate(() => {
    const el = document.querySelector('script[type="application/ld+json"]');
    return JSON.parse(el?.textContent ?? "{}")["@graph"] as { "@type": string; mainEntity?: unknown[] }[];
  });
  expect(graph.map((g) => g["@type"])).toEqual(["WebApplication", "BreadcrumbList", "HowTo", "FAQPage"]);
  expect(graph[3].mainEntity).toHaveLength(8);
  const llms = await page.request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain("- [ふたり相性みくじ（相性占い）](https://www.koimikujido-omikujido.com/aisho)");
});
