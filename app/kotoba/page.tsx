import type { Metadata } from "next";
import { FORTUNES } from "@/lib/fortunes";
import JsonLd from "@/components/JsonLd";
import { OG_PAGES } from "@/lib/og-manifest";
import { webPageJsonLd, withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import KotobaIndex from "./KotobaIndex";

// Prerendered once and edge-cached for every query variant: the filter
// (?kikkyo=…&status=…&q=…&page=…) is read in the browser (KotobaIndex).
// The static HTML is the plain, indexable list; filtered variants add
// noindex in the browser and keep this page as their canonical.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/kotoba", {
    title: `恋みくじの言葉一覧｜${SITE_NAME}`,
    description: `恋ことみくじに入っている${FORTUNES.length}の恋みくじの言葉を、運勢と恋の状況で探せます。それぞれの言葉に、解説と次の一歩つき。`,
  }, OG_PAGES["kotoba"]);
}

export default function KotobaPage() {
  // No Suspense fallback copy of the list: the fallback plus the resolved
  // list put two <h1>s and two filter sets in the prerendered HTML.
  // KotobaIndex itself renders the plain list for the static HTML.
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/kotoba",
          name: `恋みくじの言葉一覧｜${SITE_NAME}`,
          description: `恋ことみくじに入っている${FORTUNES.length}の恋みくじの言葉を、運勢と恋の状況で探せます。それぞれの言葉に、解説と次の一歩つき。`,
          breadcrumb: [
            { name: SITE_NAME, path: "/" },
            { name: "恋みくじの言葉", path: "/kotoba" },
          ],
        })}
      />
      <KotobaIndex />
    </>
  );
}
