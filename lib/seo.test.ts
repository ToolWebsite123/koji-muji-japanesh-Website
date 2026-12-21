import { describe, expect, it } from "vitest";
import { OG_DEFAULT } from "./og-manifest";
import { ORGANIZATION_ID, ogImage, organizationNode, organizationRef, withSeo } from "./seo";
import { SITE_URL } from "./site-url";

describe("withSeo (static, request-free)", () => {
  it("canonical, og:url and og:image are all on SITE_URL", () => {
    const meta = withSeo("/tools", { title: "道具箱", description: "説明" });
    expect(meta.alternates?.canonical).toBe("/tools");
    const og = meta.openGraph as { url?: string; images?: { url: string }[] };
    expect(og.url).toBe("/tools");
    expect(og.images?.[0].url).toBe(`${SITE_URL}${OG_DEFAULT}`);
    const twitter = meta.twitter as { images?: string[] };
    expect(twitter.images?.[0]).toBe(`${SITE_URL}${OG_DEFAULT}`);
  });

  it("a per-page share image is absolute on SITE_URL too", () => {
    expect(ogImage("/og/f001-abc.png").url).toBe(`${SITE_URL}/og/f001-abc.png`);
    const meta = withSeo("/kotoba/f001", { title: "言葉", description: "説明" }, "/og/f001-abc.png");
    const og = meta.openGraph as { images?: { url: string }[] };
    expect(og.images?.[0].url).toBe(`${SITE_URL}/og/f001-abc.png`);
  });
});

describe("Organization JSON-LD entity (Group B item 6)", () => {
  it("one @id, referenced by @id only, defined once with the full object", () => {
    expect(ORGANIZATION_ID).toBe("https://koimikujido.com/#organization");
    expect(organizationRef()).toEqual({ "@id": "https://koimikujido.com/#organization" });
    expect(organizationNode()).toEqual({
      "@type": "Organization",
      "@id": "https://koimikujido.com/#organization",
      name: "恋ことみくじ",
      url: "https://koimikujido.com/",
      logo: "https://koimikujido.com/icons/icon-512.png",
      contactPoint: { "@type": "ContactPoint", url: "https://koimikujido.com/contact" },
    });
  });
});
