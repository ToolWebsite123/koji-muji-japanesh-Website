import { describe, expect, it } from "vitest";
import { SITE_URL } from "./site-url";

// Canonical, og:url, sitemap and share images (og:image / twitter:image)
// are all static on this one domain, so pages can be prerendered.
describe("SITE_URL", () => {
  it("is the production domain over https, with no trailing slash", () => {
    expect(SITE_URL).toBe("https://www.koimikujido-omikujido.com");
  });
});
