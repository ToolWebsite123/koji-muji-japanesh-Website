import { describe, expect, it } from "vitest";
import { DOMAIN_REDIRECTS_ENABLED, hostPolicy } from "./host-policy";

describe("host policy (workers.dev noindex; domain redirects prepared, off)", () => {
  it("redirects are not enabled yet", () => {
    expect(DOMAIN_REDIRECTS_ENABLED).toBe(false);
  });

  it("workers.dev responses are noindex, nofollow and serve normally", () => {
    for (const host of ["koji-muji-japanesh-website.counternumber139.workers.dev", "x.workers.dev"]) {
      expect(hostPolicy(host, "/calendar", "")).toEqual({
        xRobotsTag: "noindex, nofollow",
        redirectTo: null,
      });
    }
  });

  it("the real domain (and local dev) get no X-Robots-Tag and no redirect", () => {
    for (const host of ["koimikujido.com", "www.koimikujido.com", "localhost", "127.0.0.1"]) {
      expect(hostPolicy(host, "/", "")).toEqual({ xRobotsTag: null, redirectTo: null });
    }
  });

  it("when enabled, workers.dev and www 301 to the bare domain, same path + query", () => {
    expect(hostPolicy("a.b.workers.dev", "/kotoba/f001", "?page=2", true).redirectTo).toBe(
      "https://koimikujido.com/kotoba/f001?page=2",
    );
    expect(hostPolicy("www.koimikujido.com", "/draw", "", true).redirectTo).toBe(
      "https://koimikujido.com/draw",
    );
    expect(hostPolicy("koimikujido.com", "/draw", "", true).redirectTo).toBeNull();
  });
});
