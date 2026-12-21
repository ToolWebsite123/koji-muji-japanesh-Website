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
      "/signs",
      "/love-type",
      "/soulmate",
      "/kataomoi",
      "/fukuen",
      "/shinnen",
      "/season",
      "/print",
      "/words",
      "/tools",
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
      "/llms.txt",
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
      "/worry/a/b",
      "/no-such-page",
    ]) {
      expect(pageCacheControl(path), path).toBeNull();
      expect(isPublicStaticPage(path), path).toBe(false);
    }
  });
});
