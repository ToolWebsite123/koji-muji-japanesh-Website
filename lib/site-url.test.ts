import { describe, expect, it } from "vitest";
import { ogOrigin, SITE_URL } from "./site-url";

// Share images (og:image / twitter:image) follow the host serving the page:
// workers.dev today, koimikujido.com once the domain connects, localhost in
// dev. Any other Host is treated as spoofed and falls back to SITE_URL.
describe("ogOrigin (share-image host)", () => {
  it("uses the current workers.dev host over https", () => {
    expect(ogOrigin("koji-muji-japanesh-website.counternumber139.workers.dev")).toBe(
      "https://koji-muji-japanesh-website.counternumber139.workers.dev",
    );
  });

  it("uses the production domain (and www) once it serves the site", () => {
    expect(ogOrigin("koimikujido.com")).toBe("https://koimikujido.com");
    expect(ogOrigin("www.koimikujido.com")).toBe("https://www.koimikujido.com");
    expect(ogOrigin("KOIMIKUJIDO.COM")).toBe("https://koimikujido.com");
  });

  it("keeps the dev port on localhost", () => {
    expect(ogOrigin("localhost:5180")).toBe("http://localhost:5180");
    expect(ogOrigin("127.0.0.1:5173")).toBe("http://127.0.0.1:5173");
    expect(ogOrigin("[::1]:5173")).toBe("http://[::1]:5173");
  });

  it("drops a stray port on public hosts", () => {
    expect(ogOrigin("koimikujido.com:8443")).toBe("https://koimikujido.com");
    expect(ogOrigin("a.b.workers.dev:8443")).toBe("https://a.b.workers.dev");
  });

  it("falls back to SITE_URL for unknown or look-alike hosts", () => {
    for (const host of [
      "evil.example",
      "koimikujido.com.evil.example",
      "evilkoimikujido.com",
      "workers.dev",
      "evilworkers.dev",
      "192.168.1.10:5173",
    ]) {
      expect(ogOrigin(host), host).toBe(SITE_URL);
    }
  });

  it("falls back to SITE_URL for smuggled userinfo, paths and junk", () => {
    for (const host of ["koimikujido.com@evil.example", "koimikujido.com/og/x.png", "koimikujido.com?x=1", "not a host", ""]) {
      expect(ogOrigin(host), host).toBe(SITE_URL);
    }
    expect(ogOrigin(null)).toBe(SITE_URL);
    expect(ogOrigin(undefined)).toBe(SITE_URL);
  });
});
