import { expect, test } from "@playwright/test";
import { gotoForm, stubTurnstile } from "./ugc-helpers";

// Owner fix 6: all three forms show Turnstile and the SERVER refuses a missing or wrong token
const FORMS = [
  { page: "/voice", api: "/api/voice", data: { category: "design", title: "テストの声です", body: "やさしい色の画面がうれしいです。", nickname: "" } },
  { page: "/post", api: "/api/post", data: { body: "今日はおはようと言えてうれしかったです。", nickname: "" } },
  { page: "/contact", api: "/api/contact", data: { kind: "usage", name: "", email: "", message: "使いかたについて質問があります。", agree: true } },
] as const;

for (const f of FORMS) {
  test(`${f.page}: Turnstile on the page, server needs a valid token`, async ({ page, request, baseURL }) => {
    await stubTurnstile(page);
    await gotoForm(page, f.page); // waits for the script from challenges.cloudflare.com

    const send = (token?: string, origin = baseURL!) =>
      request.post(f.api, { headers: { Origin: origin }, data: { ...f.data, ...(token === undefined ? {} : { token }) } });
    expect((await send()).status(), "no token").toBe(400);
    for (const bad of ["", "made-up-token"]) {
      const r = await send(bad);
      expect(r.status(), `token "${bad}"`).toBe(400);
      expect(await r.json()).toEqual({ ok: false, error: "turnstile" });
    }
    expect((await send("XXXX.DUMMY.TOKEN.XXXX", "https://evil.example")).status(), "other site").toBe(403);
    expect((await send("XXXX.DUMMY.TOKEN.XXXX")).status(), "valid token").toBe(200);
  });
}
