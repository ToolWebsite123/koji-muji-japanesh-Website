import { describe, expect, it } from "vitest";
import { DOMAIN_REDIRECTS_ENABLED, hostPolicy } from "./host-policy";

describe("host policy (domain live; redirects on)", () => {
  it("redirects are enabled", () => {
    expect(DOMAIN_REDIRECTS_ENABLED).toBe(true);
  });

  it("workers.dev 301s to the bare domain", () => {
    for (const host of ["koji-muji-japanesh-website.counternumber139.workers.dev", "x.workers.dev"]) {
      expect(hostPolicy(host, "/calendar", "")).toEqual({
        xRobotsTag: null,
        redirectTo: "https://koimikujido-omikujido.com/calendar",
      });
    }
  });

  it("the real domain (and local dev) get no X-Robots-Tag and no redirect", () => {
    for (const host of ["koimikujido-omikujido.com", "localhost", "127.0.0.1"]) {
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
    expect(hostPolicy("X.WORKERS.DEV", "/", "").redirectTo).toBe("https://koimikujido-omikujido.com/");
    expect(hostPolicy("workers.dev", "/", "").redirectTo).toBe("https://koimikujido-omikujido.com/");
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

  it("http on the real domain 301s to https, same path + query", () => {
    expect(hostPolicy("koimikujido-omikujido.com", "/ema", "?page=2", true, "http").redirectTo).toBe(
      "https://koimikujido-omikujido.com/ema?page=2",
    );
    // Chained proxies send a list; the first value is the visitor's scheme
    expect(hostPolicy("koimikujido-omikujido.com", "/", "", true, "http, https").redirectTo).toBe(
      "https://koimikujido-omikujido.com/",
    );
    expect(hostPolicy("KOIMIKUJIDO-OMIKUJIDO.COM", "/", "", true, "HTTP").redirectTo).toBe(
      "https://koimikujido-omikujido.com/",
    );
  });

  it("https / missing proto on the real domain never redirects", () => {
    for (const proto of ["https", "https, http", "", null]) {
      expect(hostPolicy("koimikujido-omikujido.com", "/", "", true, proto).redirectTo).toBeNull();
    }
    expect(hostPolicy("koimikujido-omikujido.com", "/", "").redirectTo).toBeNull();
  });

  it("http proto does not change workers.dev / www / local behaviour", () => {
    // Still the existing canonical 301 (already https), not a same-host one
    expect(hostPolicy("x.workers.dev", "/draw", "", true, "http").redirectTo).toBe(
      "https://koimikujido-omikujido.com/draw",
    );
    expect(hostPolicy("www.koimikujido-omikujido.com", "/draw", "", true, "http").redirectTo).toBe(
      "https://koimikujido-omikujido.com/draw",
    );
    // Local dev and lookalikes are never upgraded
    for (const host of ["localhost", "127.0.0.1", "koimikujido-omikujido.com.evil.example"]) {
      expect(hostPolicy(host, "/", "", true, "http").redirectTo, host).toBeNull();
    }
  });
});
