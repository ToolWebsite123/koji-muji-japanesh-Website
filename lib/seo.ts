// SEO helpers. Canonical and og:url come from SITE_URL (lib/site-url.ts) via
// `metadataBase` in app/layout.tsx, so pages only pass paths. Share images
// (og:image / twitter:image) are the one exception: they are absolute URLs
// on the host serving the request (workers.dev today, the domain later), so
// LINE/X previews load the image before the domain is connected.

import type { Metadata } from "next";
import { OG_DEFAULT } from "./og-manifest";
import { SITE_NAME, siteOrigin } from "./site";
import { SITE_URL } from "./site-url";

export { INDEXED_PAGES } from "./seo-pages";

// og:image entry for a share image path on the current host
export function ogImage(origin: string, path: string = OG_DEFAULT) {
  return { url: `${origin}${path}`, width: 1200, height: 630, alt: SITE_NAME };
}

// Adds canonical, Open Graph and X (Twitter) tags that match the page's own
// title/description. `imagePath` is a public/og path (default: the site image).
export async function withSeo(
  path: string,
  meta: Metadata & { title: string; description: string },
  imagePath: string = OG_DEFAULT,
): Promise<Metadata> {
  const image = ogImage(await siteOrigin(), imagePath);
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
