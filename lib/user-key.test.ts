import { describe, expect, it } from "vitest";
import { signText } from "./cookies";
import { anonKeyCookie, isAnonKey, isUserKey, newAnonKey, readAnonKey, USER_COOKIE } from "./user-key";

const SECRET = "test-secret";

describe("user key", () => {
  it("makes random anonymous keys in the expected format", () => {
    const a = newAnonKey();
    const b = newAnonKey();
    expect(isAnonKey(a)).toBe(true);
    expect(isUserKey(a)).toBe(true);
    expect(a).not.toBe(b);
  });

  it("rejects anything that is not an anonymous device key", () => {
    expect(isUserKey("u:abc123")).toBe(false);
    expect(isAnonKey("u:abc123")).toBe(false);
    expect(isUserKey("a:short")).toBe(false);
    expect(isUserKey("x:" + "a".repeat(22))).toBe(false);
  });

  it("reads back a signed cookie and rejects a forged one", async () => {
    const key = newAnonKey();
    const setCookie = await anonKeyCookie(key, SECRET, false);
    const value = setCookie.split(";")[0];
    expect(await readAnonKey(value, SECRET)).toBe(key);

    const forged = await signText(newAnonKey(), "other-secret");
    expect(await readAnonKey(`${USER_COOKIE}=${forged}`, SECRET)).toBeNull();
    // A signed value in the wrong format is not accepted either
    const other = await signText("u:someone", SECRET);
    expect(await readAnonKey(`${USER_COOKIE}=${other}`, SECRET)).toBeNull();
  });
});
