// SEO helpers. Absolute URLs come from SITE_URL (lib/site-url.ts) via `metadataBase`
// in app/layout.tsx, so pages only pass paths.

import type { Metadata } from "next";
import { OG_DEFAULT } from "./og-manifest";
import { SITE_NAME } from "./site";
import { SITE_URL } from "./site-url";

export { INDEXED_PAGES } from "./seo-pages";

export const OG_IMAGE = { url: OG_DEFAULT, width: 1200, height: 630, alt: SITE_NAME };

// Adds canonical, Open Graph and X (Twitter) tags that match the page's own title/description
export function withSeo(path: string, meta: Metadata & { title: string; description: string }): Metadata {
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
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [OG_DEFAULT] },
  };
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
