import { describe, expect, it } from "vitest";
import { buildRobotsTxt } from "./robots-txt";

describe("robots.txt (audit H9)", () => {
  it("disallows admin, API and /kotoba?q= search variants, lists the one sitemap", () => {
    const body = buildRobotsTxt();
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Disallow: /api/");
    // Faceted free-text search trap; plain /kotoba and ?page=N stay open
    expect(body).toContain("Disallow: /kotoba?*q=");
    expect(body).not.toContain("Disallow: /kotoba\n");
    expect(body).not.toContain("page=");
    expect(body).toContain("Sitemap: https://www.koimikujido-omikujido.com/sitemap.xml");
    // Sub-sitemaps were removed (audit H9), never advertised
    expect(body).not.toContain("sitemap-pages");
    expect(body).not.toContain("sitemap-kotoba");
    expect(body).not.toContain("sitemap-love-type");
  });
});
