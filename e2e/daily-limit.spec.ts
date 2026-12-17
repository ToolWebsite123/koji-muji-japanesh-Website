import { expect, test } from "@playwright/test";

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

// PRD G1: one draw per user per fortune day, enforced on the server (D1)
test.describe("G1 daily limit with user key", () => {
  test("same result after losing the draw cookie, new result for a new user", async ({ page, browser }) => {
    await page.goto("/");

    // First draw: gets an anonymous id cookie (kk_uid) and a draw cookie (kk_draw)
    const first = await page.request.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } });
    expect(first.ok()).toBe(true);
    const a = await first.json();
    expect(a.already).toBe(false);

    const names = (await page.context().cookies()).map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(["kk_uid", "kk_draw"]));
    const uid = (await page.context().cookies()).find((c) => c.name === "kk_uid");
    expect(uid?.httpOnly).toBe(true);

    // Lose only the draw cookie: the server still knows this user drew today
    await page.context().clearCookies({ name: "kk_draw" });
    const second = await page.request.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } });
    const b = await second.json();
    expect(b).toMatchObject({ ok: true, already: true, slug: a.slug });

    // The draw cookie is restored, and /draw sends the user to today's result
    await page.context().clearCookies({ name: "kk_draw" });
    await page.goto("/draw");
    await expect(page).toHaveURL(new RegExp(`/result/${a.slug}$`));
    // Owner view (reactions) works through the user key alone
    await expect(page.getByRole("button", { name: "刺さった" })).toBeVisible();

    // Two requests at the same time from one user give one result
    const [r1, r2] = await Promise.all([
      page.request.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } }),
      page.request.post("/api/draw", { data: PROFILE, headers: { Origin: "http://localhost:5180" } }),
    ]);
    expect((await r1.json()).slug).toBe(a.slug);
    expect((await r2.json()).slug).toBe(a.slug);

    // A different person (fresh browser context) gets a separate draw
    const other = await browser.newContext();
    const res = await other.request.post(`${test.info().project.use.baseURL}/api/draw`, { data: PROFILE, headers: { Origin: "http://localhost:5180" } });
    const c = await res.json();
    expect(c.already).toBe(false);
    expect(c.slug).not.toBe(a.slug);
    await other.close();
  });

  test("today counter endpoint is cached for 60 seconds", async ({ request }) => {
    const res = await request.get("/api/stats/today");
    expect(res.status()).toBe(200);
    expect(res.headers()["cache-control"]).toContain("max-age=60");
    const body = await res.json();
    expect(body.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeof body.draws).toBe("number");
  });
});
