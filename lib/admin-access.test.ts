import { describe, expect, it } from "vitest";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  adminNotFoundResponse,
  adminAllowed,
  adminConfigured,
  checkAdminSecret,
  createAdminSession,
  timingSafeEqual,
  verifyAdminSession,
} from "./admin-access";

const SECRET = "test-admin-secret-long-enough";

describe("admin secret door", () => {
  it("fails closed without a secret, or with a too-short one", async () => {
    expect(adminConfigured(undefined)).toBe(false);
    expect(adminConfigured("short")).toBe(false);
    expect(adminConfigured(SECRET)).toBe(true);
    expect(await checkAdminSecret(SECRET, undefined)).toBe(false);
    expect(await verifyAdminSession("anything", undefined)).toBe(false);
  });

  it("accepts only the exact secret", async () => {
    expect(await checkAdminSecret(SECRET, SECRET)).toBe(true);
    expect(await checkAdminSecret("wrong-secret-value", SECRET)).toBe(false);
    expect(await checkAdminSecret("", SECRET)).toBe(false);
    expect(await timingSafeEqual("abc", "abc")).toBe(true);
    expect(await timingSafeEqual("abc", "abd")).toBe(false);
    expect(await timingSafeEqual("abc", "abcd")).toBe(false);
  });

  it("session cookie verifies until expiry and not after", async () => {
    const now = 1_700_000_000_000;
    const session = await createAdminSession(SECRET, now);
    expect(ADMIN_SESSION_MAX_AGE).toBe(7 * 24 * 60 * 60); // 7 days
    expect(await verifyAdminSession(session, SECRET, now + 1000)).toBe(true);
    expect(await verifyAdminSession(session, SECRET, now + 6 * 24 * 60 * 60 * 1000)).toBe(true);
    expect(await verifyAdminSession(session, SECRET, now + 7 * 24 * 60 * 60 * 1000 + 1000)).toBe(false);
    expect(await verifyAdminSession(session, "another-long-secret-value", now)).toBe(false);
    expect(await verifyAdminSession(`${session}x`, SECRET, now)).toBe(false);
  });

  it("the unauthenticated answer is a plain 404 with no hint", async () => {
    const res = adminNotFoundResponse();
    expect(res.status).toBe(404);
    const text = await res.text();
    expect(text).toBe("Not Found");
    expect(text).not.toContain("admin");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("adminAllowed reads only the signed session cookie", async () => {
    const session = await createAdminSession(SECRET);
    const withCookie = {
      url: "https://www.koimikujido-omikujido.com/admin",
      headers: new Headers({ cookie: `${ADMIN_COOKIE}=${session}` }),
    };
    expect(await adminAllowed(withCookie, SECRET)).toBe(true);
    const forged = {
      url: "https://www.koimikujido-omikujido.com/admin",
      headers: new Headers({ cookie: `${ADMIN_COOKIE}=forged`, "Cf-Access-Jwt-Assertion": "a.b.c" }),
    };
    expect(await adminAllowed(forged, SECRET)).toBe(false);
    const none = { url: "http://localhost/admin", headers: new Headers() };
    expect(await adminAllowed(none, SECRET)).toBe(false);
  });
});
