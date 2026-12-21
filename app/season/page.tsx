import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import SeasonContent from "@/components/SeasonContent";
import data from "@/data/season-fortunes.json";
import { SEASON_NEUTRAL_DESCRIPTION, SEASON_NEUTRAL_TITLE, type SeasonMessage } from "@/lib/season";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import SeasonGate from "./SeasonGate";
import SeasonHeader from "./SeasonHeader";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

const MESSAGES = data as SeasonMessage[];

// Group C item 20: the static title/description are the neutral
// 季節の恋みくじ wording (never stale in cached HTML); SeasonHeader
// adjusts them in the browser to the active/next season. See lib/season.ts.
export function generateMetadata(): Metadata {
  return withSeo("/season", {
    title: SEASON_NEUTRAL_TITLE,
    description: SEASON_NEUTRAL_DESCRIPTION,
  }, OG_PAGES["season"]);
}

export default function SeasonPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "季節の恋みくじ" }]} />
      <SeasonHeader />
      <SeasonGate messages={MESSAGES} />
      <SeasonContent />
    </div>
  );
}
