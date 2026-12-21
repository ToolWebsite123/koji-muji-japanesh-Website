// SEO helpers. Canonical, og:url and share images (og:image / twitter:image)
// all come from SITE_URL (lib/site-url.ts), the same domain as the canonical.
// Nothing here reads the request (no headers()), so every page using withSeo
// can be prerendered once at build time and cached by Cloudflare.

import type { Metadata } from "next";
import { OG_DEFAULT } from "./og-manifest";
import { SITE_NAME } from "./site";
import { SITE_URL } from "./site-url";

export { INDEXED_PAGES } from "./seo-pages";

// og:image entry for a share image path, absolute on SITE_URL
export function ogImage(path: string = OG_DEFAULT) {
  return { url: `${SITE_URL}${path}`, width: 1200, height: 630, alt: SITE_NAME };
}

// Adds canonical, Open Graph and X (Twitter) tags that match the page's own
// title/description. `imagePath` is a public/og path (default: the site image).
export function withSeo(
  path: string,
  meta: Metadata & { title: string; description: string },
  imagePath: string = OG_DEFAULT,
): Metadata {
  const image = ogImage(imagePath);
  return {
    ...meta,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "ja_JP",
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
    contactPoint: { "@type": "ContactPoint", url: absoluteUrl("/contact") },
  };
}
