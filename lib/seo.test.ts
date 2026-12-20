import { describe, expect, it } from "vitest";
import { OG_DEFAULT } from "./og-manifest";
import { ogImage, withSeo } from "./seo";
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
