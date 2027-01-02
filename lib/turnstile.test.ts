import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkTurnstile, DUMMY_TOKEN, TEST_SECRET, verifyTurnstile } from "./turnstile";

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

describe("checkTurnstile", () => {
  const at = (url: string) => ({ url, headers: new Headers() });
  it("the public test secret works only on localhost", async () => {
    expect(await checkTurnstile(at("http://localhost:5173/api/voice"), DUMMY_TOKEN, TEST_SECRET)).toBe(true);
    expect(await checkTurnstile(at("https://www.koimikujido-omikujido.com/api/voice"), DUMMY_TOKEN, TEST_SECRET)).toBe(false);
  });
  it("real secret: Cloudflare decides, the dummy token is not special", async () => {
    const no = (async () => new Response(JSON.stringify({ success: false }))) as unknown as typeof fetch;
    expect(await checkTurnstile(at("https://www.koimikujido-omikujido.com/api/voice"), DUMMY_TOKEN, "real", no)).toBe(false);
  });
});

// Every API that stores what a visitor writes must use the check
describe("posting APIs", () => {
  it.each(["voice", "post", "contact"])("/api/%s calls checkTurnstile and sameOrigin", (name) => {
    const src = readFileSync(`app/api/${name}/route.ts`, "utf8");
    expect(src).toContain("await checkTurnstile(request,");
    expect(src).toContain("if (!sameOrigin(request))");
  });
});
