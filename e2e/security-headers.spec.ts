import { expect, test } from "@playwright/test";

// Security headers on pages and API responses, and pages still work under CSP.
test("security headers are present and the home page loads without CSP errors", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  const res = await page.goto("/");
  const headers = res!.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).toContain("frame-src https://challenges.cloudflare.com");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["strict-transport-security"]).toBe("max-age=31536000; includeSubDomains");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors.filter((e) => e.includes("Content Security Policy"))).toEqual([]);

  const api = await request.get("/api/stats/today");
  expect(api.headers()["x-content-type-options"]).toBe("nosniff");
  expect(api.headers()["content-security-policy"]).toContain("default-src 'self'");
});
