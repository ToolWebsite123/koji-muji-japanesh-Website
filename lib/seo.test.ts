import { describe, expect, it } from "vitest";
import { OG_DEFAULT } from "./og-manifest";
import { ORGANIZATION_ID, ogImage, organizationNode, organizationRef, toolPageJsonLd, webPageJsonLd, withSeo } from "./seo";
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

  it("keeps hreflang languages and og locale, canonical stays the page path (/en pair)", () => {
    const languages = { ja: "/", en: "/en", "x-default": "/" };
    const en = withSeo("/en", {
      title: "Koi-Mikuji",
      description: "English guide",
      alternates: { languages },
      openGraph: { locale: "en_US" },
    });
    expect(en.alternates?.canonical).toBe("/en");
    expect(en.alternates?.languages).toEqual(languages);
    expect((en.openGraph as { locale?: string }).locale).toBe("en_US");
    const home = withSeo("/", { title: "恋みくじ", description: "説明", alternates: { languages } });
    expect(home.alternates?.canonical).toBe("/");
    expect(home.alternates?.languages).toEqual(languages);
    expect((home.openGraph as { locale?: string }).locale).toBe("ja_JP");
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
    expect(ORGANIZATION_ID).toBe("https://www.koimikujido-omikujido.com/#organization");
    expect(organizationRef()).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
    expect(organizationNode()).toEqual({
      "@type": "Organization",
      "@id": "https://www.koimikujido-omikujido.com/#organization",
      name: "恋ことみくじ",
      url: "https://www.koimikujido-omikujido.com/",
      logo: "https://www.koimikujido-omikujido.com/icons/icon-512.png",
      contactPoint: { "@type": "ContactPoint", email: "koimikujodo45@gmail.com", url: "https://www.koimikujido-omikujido.com/contact" },
    });
  });
});

describe("toolPageJsonLd (audit H1: seiza + aisho methods)", () => {
  it("Breadcrumb + WebApplication + FAQPage + one Organization, FAQ text exact", () => {
    const faq = [{ q: "無料ですか？", a: "はい、無料です。" }];
    const ld = toolPageJsonLd({
      path: "/seiza",
      name: "星座占い｜12星座・今日の恋愛運ランキング",
      description: "説明",
      dateModified: "2027-01-01",
      breadcrumb: [
        { name: "恋ことみくじ", path: "/" },
        { name: "星座占い（今日の恋愛運）", path: "/seiza" },
      ],
      faq,
    });
    const graph = ld["@graph"] as Record<string, unknown>[];
    expect(graph.map((n) => n["@type"])).toEqual(["BreadcrumbList", "WebApplication", "FAQPage", "Organization", "WebSite"]);
    expect(graph[0].itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
      { "@type": "ListItem", position: 2, name: "星座占い（今日の恋愛運）", item: "https://www.koimikujido-omikujido.com/seiza" },
    ]);
    const app = graph[1];
    expect(app["@id"]).toBe("https://www.koimikujido-omikujido.com/seiza#app");
    expect(app.url).toBe("https://www.koimikujido-omikujido.com/seiza");
    expect(app.applicationCategory).toBe("LifestyleApplication");
    expect(app.operatingSystem).toBe("Web");
    expect(app.inLanguage).toBe("ja");
    expect(app.isAccessibleForFree).toBe(true);
    expect(app.offers).toEqual({ "@type": "Offer", price: "0", priceCurrency: "JPY" });
    expect(app.dateModified).toBe("2027-01-01");
    expect(app.author).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
    expect(app.isPartOf).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#website" });
    expect(graph[2].mainEntity).toEqual([
      { "@type": "Question", name: "無料ですか？", acceptedAnswer: { "@type": "Answer", text: "はい、無料です。" } },
    ]);
    expect(graph.filter((n) => n["@type"] === "Organization")).toHaveLength(1);
  });
});

describe("webPageJsonLd (audit M2: legal/hub pages)", () => {
  it("WebPage + BreadcrumbList + one Organization, no rating/author person/sameAs", () => {
    const ld = webPageJsonLd({
      path: "/privacy",
      name: "プライバシーポリシー｜恋ことみくじ",
      description: "説明",
      breadcrumb: [
        { name: "恋ことみくじ", path: "/" },
        { name: "プライバシーポリシー", path: "/privacy" },
      ],
    });
    const graph = ld["@graph"] as Record<string, unknown>[];
    expect(graph.map((n) => n["@type"])).toEqual(["WebPage", "BreadcrumbList", "Organization", "WebSite"]);
    expect(graph[0]["@id"]).toBe("https://www.koimikujido-omikujido.com/privacy#webpage");
    expect(graph[0].url).toBe("https://www.koimikujido-omikujido.com/privacy");
    expect(graph[0].inLanguage).toBe("ja");
    expect(graph[0].publisher).toEqual({ "@id": "https://www.koimikujido-omikujido.com/#organization" });
    expect(graph[0].breadcrumb).toEqual({ "@id": "https://www.koimikujido-omikujido.com/privacy#breadcrumb" });
    expect(graph[1]["@id"]).toBe("https://www.koimikujido-omikujido.com/privacy#breadcrumb");
    expect(graph[1].itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
      { "@type": "ListItem", position: 2, name: "プライバシーポリシー", item: "https://www.koimikujido-omikujido.com/privacy" },
    ]);
    const serialized = JSON.stringify(ld);
    expect(serialized).not.toContain("aggregateRating");
    expect(serialized).not.toContain("sameAs");
    expect(graph.filter((n) => n["@type"] === "Organization")).toHaveLength(1);
  });
});
