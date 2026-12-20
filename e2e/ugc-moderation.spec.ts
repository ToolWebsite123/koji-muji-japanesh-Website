import { expect, test } from "@playwright/test";
import { gotoForm, loginAdmin, stubTurnstile, uniq } from "./ugc-helpers";

// Item 6: /voice + /post posting safety, end to end.
// - Turnstile is verified on the SERVER: no token / wrong token = refused.
// - URLs in the text are refused, and approved text is rendered as plain
//   text (never linkified), so there is no UGC link to put rel on — except
//   the "similar voices" hint, whose link text is a UGC title and which
//   carries rel="ugc nofollow".
// - A post is invisible to everyone else (public list, similar API, likes)
//   until the owner approves it in /admin; then it becomes public.
const TOKEN = "XXXX.DUMMY.TOKEN.XXXX";

test("voice + post: Turnstile required, URL refused, pending hidden, approved public, no UGC links", async ({
  page,
  browser,
  baseURL,
}) => {
  const tag = uniq();
  const voiceTitle = `確認テストの声 ${tag}`;
  const postText = `確認テストの恋の声です。今日も少し勇気を出せました ${tag}`;
  const forms = [
    {
      api: "/api/voice",
      data: { category: "design", title: voiceTitle, body: "確認テストの内容です。やさしい画面がうれしいです。", nickname: "" },
      urlData: { category: "design", title: "見て https://example.com", body: "確認テストの内容です。", nickname: "" },
    },
    {
      api: "/api/post",
      data: { body: postText, nickname: "" },
      urlData: { body: "見て https://example.com うれしかったです。", nickname: "" },
    },
  ] as const;

  // No token / empty / made-up token: the server refuses both forms
  for (const f of forms) {
    const send = (data: Record<string, unknown>) =>
      page.request.post(f.api, { headers: { Origin: baseURL! }, data });
    expect((await send({ ...f.data })).status(), `${f.api} no token`).toBe(400);
    for (const bad of ["", "made-up-token"]) {
      const r = await send({ ...f.data, token: bad });
      expect(r.status(), `${f.api} token "${bad}"`).toBe(400);
      expect(await r.json()).toEqual({ ok: false, error: "turnstile" });
    }
    // A URL in the text is refused even with a valid token
    const url = await send({ ...f.urlData, token: TOKEN });
    expect(url.status(), `${f.api} URL text`).toBe(400);
    expect(await url.json()).toEqual({ ok: false, error: "url" });
  }

  // Valid submissions from this device
  const ids: Record<string, number> = {};
  for (const f of forms) {
    const r = await page.request.post(f.api, {
      headers: { Origin: baseURL! },
      data: { ...f.data, token: TOKEN },
    });
    expect(r.status(), `${f.api} valid`).toBe(200);
    ids[f.api] = ((await r.json()) as { id: number }).id;
    expect(ids[f.api]).toBeGreaterThan(0);
  }

  // Pending: another device sees neither post, in any public place
  const other = await browser.newContext({ baseURL });
  const otherPage = await other.newPage();
  await otherPage.goto("/voice?sort=new");
  await expect(otherPage.locator(`#voice-${ids["/api/voice"]}`)).toHaveCount(0);
  await expect(otherPage.getByText(voiceTitle)).toHaveCount(0);
  await otherPage.goto("/post?sort=new");
  await expect(otherPage.locator(`#post-${ids["/api/post"]}`)).toHaveCount(0);
  await expect(otherPage.getByText(postText)).toHaveCount(0);
  const similarPending = await other.request.get(`/api/voice/similar?q=${encodeURIComponent(voiceTitle)}`);
  const similarPendingBody = (await similarPending.json()) as { items: { id: number }[] };
  expect(similarPendingBody.items.map((i) => i.id)).not.toContain(ids["/api/voice"]);
  for (const likeApi of ["/api/voice/like", "/api/post/like"]) {
    const id = likeApi.startsWith("/api/voice") ? ids["/api/voice"] : ids["/api/post"];
    const r = await other.request.post(likeApi, { headers: { Origin: baseURL! }, data: { id } });
    expect(r.status(), `${likeApi} on pending`).toBe(404);
  }

  // Owner approves both in /admin
  await loginAdmin(page);
  for (const [kind, id] of [
    ["voice", ids["/api/voice"]],
    ["post", ids["/api/post"]],
  ] as const) {
    const r = await page.request.post("/api/admin/update", {
      headers: { Origin: baseURL! },
      data: { kind, id, action: "approve" },
    });
    expect(r.ok(), `approve ${kind}`).toBe(true);
  }

  // Approved: public for the other device, rendered as plain text —
  // the item contains no anchor at all, let alone an external UGC link
  await otherPage.goto("/voice?sort=new");
  const voiceItem = otherPage.locator(`#voice-${ids["/api/voice"]}`);
  await expect(voiceItem).toContainText(voiceTitle);
  await expect(voiceItem.locator("a")).toHaveCount(0);
  await otherPage.goto("/post?sort=new");
  const postItem = otherPage.locator(`#post-${ids["/api/post"]}`);
  await expect(postItem).toContainText(postText);
  await expect(postItem.locator("a")).toHaveCount(0);

  // The one place UGC text sits inside a link (similar-voices hint):
  // internal anchor, rel="ugc nofollow"
  await stubTurnstile(otherPage);
  await gotoForm(otherPage, "/voice");
  await otherPage.getByLabel("タイトル").fill(voiceTitle);
  const similarLink = otherPage.getByRole("link", { name: voiceTitle });
  await expect(similarLink).toBeVisible();
  await expect(similarLink).toHaveAttribute("href", `#voice-${ids["/api/voice"]}`);
  await expect(similarLink).toHaveAttribute("rel", "ugc nofollow");
  await other.close();
});
