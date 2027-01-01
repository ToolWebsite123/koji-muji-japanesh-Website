import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isPublicStaticPage, pageCacheControl, PUBLIC_PAGE_CACHE_CONTROL, staticCacheControl } from "./cache-headers";

describe("static cache headers", () => {
  it("content-named fonts and OG images are kept for a year", () => {
    expect(staticCacheControl("/fonts/shippori-mincho-119-800-normal.woff2")).toContain("immutable");
    expect(staticCacheControl("/og/default-51985b5b.png")).toContain("immutable");
  });

  it("fonts.css (one fixed name) is kept for an hour only", () => {
    expect(staticCacheControl("/fonts/fonts.css")).toBe("public, max-age=3600");
  });

  it("images, icons, favicon and manifest are kept for a year (not immutable)", () => {
    for (const path of [
      "/images/hero-home.webp",
      "/images/content/calendar.webp",
      "/icons/icon-512.png",
      "/favicon.ico",
      "/favicon.svg",
      "/manifest.webmanifest",
    ]) {
      expect(staticCacheControl(path), path).toBe("public, max-age=31536000");
    }
  });

  it("guide-step images are kept for a year (not immutable, fixed names)", () => {
    for (const path of ["/guide-steps/aisho-1.webp", "/guide-steps/aisho-1-desktop.webp"]) {
      expect(staticCacheControl(path), path).toBe("public, max-age=31536000");
    }
    expect(staticCacheControl("/guide-steps/evil.js")).toBeNull();
  });

  it("other files get no static-file header", () => {
    expect(staticCacheControl("/fonts/evil.js")).toBeNull();
    expect(staticCacheControl("/og/nested/x.png")).toBeNull();
  });
});

describe("public page cache headers", () => {
  it("every prerendered public page is public and Cloudflare-cacheable", () => {
    for (const path of [
      "/",
      "/calendar",
      "/aisho",
      "/aisho/gogyo",
      "/aisho/seimei",
      "/aisho/kyusei",
      "/aisho/suuhi",
      "/signs",
      "/signs/line",
      "/signs/shokuba",
      "/love-type",
      "/love-type/aisho",
      "/love-type/aisho/hidamari-hidamari",
      "/soulmate",
      "/kataomoi",
      "/fukuen",
      "/enkyori",
      "/ketsueki",
      "/tarot",
      "/tanjoubi",
      "/jinja",
      "/omikuji-junban",
      "/shinnen",
      "/season",
      "/print",
      "/words",
      "/tools",
      "/guide",
      "/news",
      "/column",
      "/column/kekka-no-mikata",
      "/kotoba",
      "/kotoba/f001",
      "/kotoba/f427",
      "/worry",
      "/worry/kataomoi",
      "/faq",
      "/about-mikuji",
      "/about",
      "/contact",
      "/disclaimer",
      "/external",
      "/privacy",
      "/terms",
      "/offline",
      "/robots.txt",
    ]) {
      expect(pageCacheControl(path), path).toBe(PUBLIC_PAGE_CACHE_CONTROL);
      expect(isPublicStaticPage(path), path).toBe(true);
    }
    expect(PUBLIC_PAGE_CACHE_CONTROL).toContain("public");
    expect(PUBLIC_PAGE_CACHE_CONTROL).toContain("max-age=");
    expect(PUBLIC_PAGE_CACHE_CONTROL).toContain("s-maxage=");
    expect(PUBLIC_PAGE_CACHE_CONTROL).not.toContain("private");
    expect(PUBLIC_PAGE_CACHE_CONTROL).not.toContain("no-store");
  });

  it("dynamic and personal pages and APIs stay uncached (no header added)", () => {
    for (const path of [
      "/draw",
      "/result/abc123",
      "/pair/token",
      "/post",
      "/voice",
      "/seiza",
      "/llms.txt",
      "/history",
      "/collection",
      "/diary",
      "/admin",
      "/admin/login",
      "/api/draw",
      "/api/print",
      "/kotoba/f001/extra",
      "/kotoba/u1",
      "/sitemap.xml",
      "/sitemap-pages.xml",
      "/sitemap-kotoba.xml",
      "/worry/a/b",
      "/column/a/b",
      "/love-type/aisho/a/b",
      "/aisho/gogyo/extra",
      "/ema",
      "/no-such-page",
    ]) {
      expect(pageCacheControl(path), path).toBeNull();
      expect(isPublicStaticPage(path), path).toBe(false);
    }
  });

  // H2 sync guard: every force-static page/route in app/ must be in the
  // public cache list, so a new static page cannot silently miss the
  // edge cache again. Dynamic segments get a sample value.
  it("every force-static route in app/ is public-cacheable", () => {
    const routes: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name === "page.tsx" || e.name === "route.ts") {
          if (!readFileSync(p, "utf8").includes('dynamic = "force-static"')) continue;
          const route =
            "/" +
            dir
              .replace(/^app\/?/, "")
              .split("/")
              .filter((s) => s && !s.startsWith("("))
              .map((s) => (s.startsWith("[") ? "f001" : s))
              .join("/");
          routes.push(route === "/" ? "/" : route.replace(/\/$/, ""));
        }
      }
    };
    walk("app");
    expect(routes.length).toBeGreaterThan(40);
    for (const route of routes) {
      expect(isPublicStaticPage(route), route).toBe(true);
    }
  });
});
