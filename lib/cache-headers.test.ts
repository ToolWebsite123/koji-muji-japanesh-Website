import { describe, expect, it } from "vitest";
import { staticCacheControl } from "./cache-headers";

describe("static cache headers", () => {
  it("content-named fonts and OG images are kept for a year", () => {
    expect(staticCacheControl("/fonts/shippori-mincho-119-800-normal.woff2")).toContain("immutable");
    expect(staticCacheControl("/og/default-51985b5b.png")).toContain("immutable");
  });

  it("fonts.css (one fixed name) is kept for an hour only", () => {
    expect(staticCacheControl("/fonts/fonts.css")).toBe("public, max-age=3600");
  });

  it("pages, APIs and everything else keep the default (no header added)", () => {
    expect(staticCacheControl("/")).toBeNull();
    expect(staticCacheControl("/post")).toBeNull();
    expect(staticCacheControl("/api/print")).toBeNull();
    expect(staticCacheControl("/fonts/evil.js")).toBeNull();
    expect(staticCacheControl("/og/nested/x.png")).toBeNull();
  });
});
