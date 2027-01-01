import { KOTOBA_IDS } from "@/lib/kotoba";
import { KOTOBA_INDEXABLE } from "@/lib/seo-pages";
import { sitemapXml } from "@/lib/sitemap-xml";
import { userFortuneHref } from "@/lib/user-fortune";
import { getApprovedUserFortuneSitemap } from "@/lib/user-fortune-list";
export const dynamic = "force-dynamic";
export async function GET() {
  let user: { id: number; lastModified: string }[] = [];
  try { user = await getApprovedUserFortuneSitemap(); } catch { /* static still served */ }
  return sitemapXml([
    ...(KOTOBA_INDEXABLE ? KOTOBA_IDS.map((id) => ({ path: `/kotoba/${id}`, priority: 0.5, changeFrequency: "yearly", lastModified: "2026-12-21" })) : []),
    ...user.map((f) => ({ path: userFortuneHref(f.id), priority: 0.4, changeFrequency: "monthly", lastModified: f.lastModified })),
  ]);
}
