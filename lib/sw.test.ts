import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// public/sw.js is plain JS served as-is, so these assertions read the
// real file: personal pages must never be saved by the service worker
// (audit C4), and guide-step images are cache-first like other images.
const sw = readFileSync("public/sw.js", "utf8");

describe("service worker cache policy", () => {
  it("personal pages are in NO_CACHE_PAGES", () => {
    const list = sw.match(/const NO_CACHE_PAGES = \[([\s\S]*?)\];/)?.[1] ?? "";
    for (const path of ["/draw", "/admin", "/api/", "/post", "/result", "/history", "/diary", "/collection", "/pair"]) {
      expect(list, path).toContain(`"${path}"`);
    }
  });

  it("pages cache was renamed so old personal copies are dropped on activate", () => {
    expect(sw).toContain('const PAGES = "kk-pages-v2"');
    // activate deletes every cache not in the keep list (incl. kk-pages)
    // and purges NO_CACHE entries from the current pages cache
    expect(sw).toMatch(/if \(!keep\.includes\(key\)\) await caches\.delete\(key\)/);
    expect(sw).toContain("NO_CACHE_PAGES.some((p) => pathname.startsWith(p))");
  });

  it("guide-step images are cache-first", () => {
    expect(sw).toContain("guide-steps");
    expect(sw).toMatch(/_next\\\/static\|fonts\|icons\|og\|guide-steps/);
  });

  it("precache version hash includes sw.js itself", () => {
    const script = readFileSync("scripts/sw-precache.mjs", "utf8");
    expect(script).toContain(".update(sw)");
  });
});
