// SEO helpers. Canonical, og:url and share images (og:image / twitter:image)
// all come from SITE_URL (lib/site-url.ts), the same domain as the canonical.
// Nothing here reads the request (no headers()), so every page using withSeo
// can be prerendered once at build time and cached by Cloudflare.

import type { Metadata } from "next";
import { OG_DEFAULT } from "./og-manifest";
import { OPERATOR, SITE_NAME } from "./site";
import { SITE_URL } from "./site-url";

export { INDEXED_PAGES } from "./seo-pages";

// og:image entry for a share image path, absolute on SITE_URL
export function ogImage(path: string = OG_DEFAULT) {
  return { url: `${SITE_URL}${path}`, width: 1200, height: 630, alt: SITE_NAME };
}

// Adds canonical, Open Graph and X (Twitter) tags that match the page's own
// title/description. `imagePath` is a public/og path (default: the site image).
// A page may pass alternates.languages (hreflang) and openGraph.locale:
// both are kept, everything else in alternates/openGraph is rebuilt here so
// canonical and og:url can never drift from the page's own path. Only the
// home page and /en use this (2027-01-02): hreflang needs the return link
// on both pages or search engines ignore the pair.
export function withSeo(
  path: string,
  meta: Metadata & { title: string; description: string },
  imagePath: string = OG_DEFAULT,
): Metadata {
  const image = ogImage(imagePath);
  const languages = meta.alternates?.languages;
  const locale = (meta.openGraph as { locale?: string } | undefined)?.locale;
  return {
    ...meta,
    alternates: { canonical: path, ...(languages ? { languages } : {}) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale ?? "ja_JP",
      url: path,
      title: meta.title,
      description: meta.description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [image.url] },
  };
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

// The site's one Organization entity. Pages that name it as author/publisher
// reference it by @id only (organizationRef) and include the full definition
// node (organizationNode) exactly once in the same @graph, so no reference
// dangles and the full object is never repeated inside a page.
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

export function organizationRef() {
  return { "@id": ORGANIZATION_ID };
}

export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    // The real 512px icon (the manifest one); /icon-512.png does not exist.
    // No sameAs: the site has no official social accounts to list.
    logo: absoluteUrl("/icons/icon-512.png"),
    contactPoint: { "@type": "ContactPoint", email: OPERATOR.email, url: absoluteUrl("/contact") },
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    inLanguage: "ja",
    publisher: organizationRef(),
  };
}

export function breadcrumbList(items: readonly { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

// One @graph for a plain content/hub/legal page (audit M2): WebPage +
// BreadcrumbList matching the visible breadcrumbs + the one Organization
// node. No author person, rating or review is claimed — the publisher is
// the Organization, referenced by @id like everywhere else.
export function webPageJsonLd(opts: {
  path: string;
  name: string;
  description: string;
  breadcrumb: readonly { name: string; path: string }[];
}) {
  const url = absoluteUrl(opts.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: opts.name,
        description: opts.description,
        inLanguage: "ja",
        isPartOf: { "@id": absoluteUrl("/#website") },
        publisher: organizationRef(),
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { "@id": `${url}#breadcrumb`, ...breadcrumbList(opts.breadcrumb) },
      organizationNode(),
      websiteNode(),
    ],
  };
}

// One @graph for a free tool page (audit H1 pattern): BreadcrumbList
// matching the visible breadcrumbs, WebApplication for the tool itself,
// FAQPage built from the SAME faq array the page renders visibly (so the
// schema text can never drift from the visible text), and the one
// Organization node. `description` is the page's meta description,
// `dateModified` its lib/content-dates.ts entry.
export function toolPageJsonLd(opts: {
  path: string;
  name: string;
  description: string;
  dateModified: string;
  breadcrumb: readonly { name: string; path: string }[];
  faq: readonly { q: string; a: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbList(opts.breadcrumb),
      {
        "@type": "WebApplication",
        "@id": absoluteUrl(`${opts.path}#app`),
        name: opts.name,
        url: absoluteUrl(opts.path),
        description: opts.description,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        dateModified: opts.dateModified,
        author: organizationRef(),
        isPartOf: { "@id": absoluteUrl("/#website") },
      },
      {
        "@type": "FAQPage",
        mainEntity: opts.faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      organizationNode(),
      websiteNode(),
    ],
  };
}
