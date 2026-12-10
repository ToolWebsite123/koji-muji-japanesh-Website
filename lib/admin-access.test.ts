import { readdirSync, readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { adminAllowed, clearAccessCache, isLocalRequest, verifyAccessJwt } from "./admin-access";

const TEAM = "koimikuji.cloudflareaccess.com";
const AUD = "aud-123";

function b64url(bytes: Uint8Array | string): string {
  const b = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes;
  let bin = "";
  for (const x of b) bin += String.fromCharCode(x);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function setup() {
  const pair = (await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"],
  )) as CryptoKeyPair;
  const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k1" };
  const fetcher = (async () => new Response(JSON.stringify({ keys: [jwk] }))) as unknown as typeof fetch;
  async function token(payload: Record<string, unknown>, kid = "k1") {
    const head = b64url(JSON.stringify({ alg: "RS256", kid }));
    const body = b64url(JSON.stringify(payload));
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${head}.${body}`));
    return `${head}.${body}.${b64url(new Uint8Array(sig))}`;
  }
  return { fetcher, token };
}

const good = () => ({ aud: [AUD], iss: `https://${TEAM}`, exp: Math.floor(Date.now() / 1000) + 600, email: "me@example.com" });

describe("admin access", () => {
  beforeEach(() => clearAccessCache());

  it("allows localhost only without a token", async () => {
    expect(isLocalRequest("http://localhost:5173/admin")).toBe(true);
    expect(isLocalRequest("https://koimikujido.com/admin")).toBe(false);
    const prod = { url: "https://koimikujido.com/admin", headers: new Headers() };
    expect(await adminAllowed(prod, { teamDomain: TEAM, aud: AUD })).toBe(false);
  });

  it("accepts a valid Cloudflare Access token", async () => {
    const { fetcher, token } = await setup();
    const t = await token(good());
    expect(await verifyAccessJwt(t, { teamDomain: TEAM, aud: AUD }, fetcher)).toBe("me@example.com");
    const req = { url: "https://koimikujido.com/admin", headers: new Headers({ "Cf-Access-Jwt-Assertion": t }) };
    expect(await adminAllowed(req, { teamDomain: TEAM, aud: AUD }, fetcher)).toBe(true);
  });

  it("rejects wrong audience, issuer, expiry, key, tampering or missing config", async () => {
    const { fetcher, token } = await setup();
    const cfg = { teamDomain: TEAM, aud: AUD };
    expect(await verifyAccessJwt(await token({ ...good(), aud: ["other"] }), cfg, fetcher)).toBeNull();
    expect(await verifyAccessJwt(await token({ ...good(), iss: "https://evil.example" }), cfg, fetcher)).toBeNull();
    expect(await verifyAccessJwt(await token({ ...good(), exp: 1 }), cfg, fetcher)).toBeNull();
    expect(await verifyAccessJwt(await token(good(), "unknown"), cfg, fetcher)).toBeNull();
    const t = await token(good());
    const [h, , s] = t.split(".");
    const forged = `${h}.${b64url(JSON.stringify({ ...good(), email: "x@evil.example" }))}.${s}`;
    expect(await verifyAccessJwt(forged, cfg, fetcher)).toBeNull();
    expect(await verifyAccessJwt(t, {}, fetcher)).toBeNull();
  });
});

// Owner fix 7: production is closed without a valid Cloudflare Access token
describe("admin in production", () => {
  beforeEach(() => clearAccessCache());
  const cfg = { teamDomain: TEAM, aud: AUD };
  const req = (url: string, headers: Record<string, string> = {}) => ({ url, headers: new Headers(headers) });

  it("localhost opens only in development (no Access settings, not through Cloudflare)", async () => {
    expect(await adminAllowed(req("http://localhost:5173/admin"), {})).toBe(true);
    expect(await adminAllowed(req("http://localhost/admin"), cfg)).toBe(false);
    expect(await adminAllowed(req("http://localhost/admin", { "CF-Ray": "abc-NRT" }), {})).toBe(false);
  });

  it("closed without a token, with a made-up token, and when Access is not set up yet", async () => {
    const { fetcher, token } = await setup();
    const url = "https://koimikujido.com/api/admin/update";
    expect(await adminAllowed(req(url), cfg, fetcher)).toBe(false);
    expect(await adminAllowed(req(url, { "Cf-Access-Jwt-Assertion": "a.b.c" }), cfg, fetcher)).toBe(false);
    expect(await adminAllowed(req(url, { "Cf-Access-Authenticated-User-Email": "me@example.com" }), cfg, fetcher)).toBe(false);
    expect(await adminAllowed(req(url, { "Cf-Access-Jwt-Assertion": await token(good()) }), {}, fetcher)).toBe(false);
    expect(await adminAllowed(req(url, { "Cf-Access-Jwt-Assertion": await token(good()) }), cfg, fetcher)).toBe(true);
  });

  it("every /api/admin route and the /admin page check access first", () => {
    const routes = readdirSync("app/api/admin", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("route.ts"));
    expect(routes.length).toBeGreaterThan(0);
    for (const r of routes) {
      const src = readFileSync(`app/api/admin/${r}`, "utf8");
      const handlers = src.split(/export (?:async )?(?:function|const) (?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/).slice(1);
      expect(handlers.length, r).toBeGreaterThan(0);
      for (const h of handlers) {
        const firstLine = h.slice(h.indexOf("{") + 1).trim();
        expect(firstLine.startsWith("if (!(await isAdminRequest(request)))"), r).toBe(true);
      }
    }
    expect(readFileSync("app/admin/page.tsx", "utf8")).toContain("if (!(await isAdminPage())) notFound();");
  });
});
