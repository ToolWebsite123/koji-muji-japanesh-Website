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
    for (const host of ["koimikujido-omikujido.com", "www.koimikujido-omikujido.com", "localhost", "127.0.0.1"]) {
      expect(hostPolicy(host, "/", "")).toEqual({ xRobotsTag: null, redirectTo: null });
    }
  });

  it("lookalike hosts never match: only a true workers.dev suffix is noindex", () => {
    // Suffix must be a whole label: these merely contain the strings.
    for (const host of [
      "workers.dev.evil.example",
      "evilworkers.dev",
      "koimikujido-omikujido.com.evil.example",
      "notkoimikujido-omikujido.com",
    ]) {
      expect(hostPolicy(host, "/", "").xRobotsTag, host).toBeNull();
    }
    // Case-insensitive, and the bare workers.dev host itself counts.
    expect(hostPolicy("X.WORKERS.DEV", "/", "").xRobotsTag).toBe("noindex, nofollow");
    expect(hostPolicy("workers.dev", "/", "").xRobotsTag).toBe("noindex, nofollow");
    expect(hostPolicy("KOIMIKUJIDO.COM", "/", "").xRobotsTag).toBeNull();
    expect(hostPolicy("WWW.KOIMIKUJIDO.COM", "/", "").xRobotsTag).toBeNull();
  });

  it("when enabled, workers.dev and www 301 to the bare domain, same path + query", () => {
    expect(hostPolicy("a.b.workers.dev", "/kotoba/f001", "?page=2", true).redirectTo).toBe(
      "https://koimikujido-omikujido.com/kotoba/f001?page=2",
    );
    expect(hostPolicy("www.koimikujido-omikujido.com", "/draw", "", true).redirectTo).toBe(
      "https://koimikujido-omikujido.com/draw",
    );
    expect(hostPolicy("koimikujido-omikujido.com", "/draw", "", true).redirectTo).toBeNull();
  });
});
