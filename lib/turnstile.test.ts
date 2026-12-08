import { describe, expect, it } from "vitest";
import { DUMMY_TOKEN, TEST_SECRET, verifyTurnstile } from "./turnstile";

describe("verifyTurnstile", () => {
  it("fails closed without a secret or token", async () => {
    expect(await verifyTurnstile(DUMMY_TOKEN, undefined, null)).toBe(false);
    expect(await verifyTurnstile("", "real-secret", null)).toBe(false);
  });
  it("test secret accepts only the dummy token, without network", async () => {
    const never = (() => {
      throw new Error("no network");
    }) as unknown as typeof fetch;
    expect(await verifyTurnstile(DUMMY_TOKEN, TEST_SECRET, null, never)).toBe(true);
    expect(await verifyTurnstile("other", TEST_SECRET, null, never)).toBe(false);
  });
  it("real secret asks Cloudflare", async () => {
    const ok = (async () => new Response(JSON.stringify({ success: true }))) as unknown as typeof fetch;
    const no = (async () => new Response(JSON.stringify({ success: false }))) as unknown as typeof fetch;
    expect(await verifyTurnstile("tok", "real", "1.2.3.4", ok)).toBe(true);
    expect(await verifyTurnstile("tok", "real", "1.2.3.4", no)).toBe(false);
  });
});
