// GET /robots.txt — admin and API are not for search engines. Sitemap URL from SITE_URL.

import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export function GET(): Response {
  const body = ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api/", "", `Sitemap: ${absoluteUrl("/sitemap.xml")}`, ""].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
