import { expect, test } from "@playwright/test";

// Same-origin + rate limits on draw/backup/restore/reaction.
test("write APIs refuse cross-site requests", async ({ request }) => {
  for (const path of ["/api/draw", "/api/backup", "/api/backup/restore", "/api/reaction"]) {
    const res = await request.post(path, {
      headers: { Origin: "https://evil.example" },
      data: {},
    });
    expect(res.status(), path).toBe(403);
  }
});

test("backup restore is rate-limited per IP (brute-force guard)", async ({ request, baseURL }) => {
  const headers = { Origin: baseURL!, "cf-connecting-ip": `203.0.113.${Math.floor(Math.random() * 200) + 1}` };
  let last = 0;
  for (let i = 0; i < 11; i++) {
    const res = await request.post("/api/backup/restore", { headers, data: { code: "ZZZZZZZZ" } });
    last = res.status();
    if (i < 10) expect(last).not.toBe(429);
  }
  expect(last).toBe(429);
});
