import type { Metadata } from "next";
import SeasonContent from "@/components/SeasonContent";
import data from "@/data/season-fortunes.json";
import { currentSeason, nextSeason, type SeasonMessage } from "@/lib/season";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import SeasonGate from "./SeasonGate";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

const MESSAGES = data as SeasonMessage[];

// Meta + body from the SEO process doc (2026-12-20), sections 6-9.
// The old meta mentioned only Christmas and Valentine; the new one covers
// all five seasons (valentine/sakura/tanabata/halloween/christmas).
export function generateMetadata(): Metadata {
  return withSeo("/season", {
    title: "クリスマス占い｜バレンタイン・七夕も引ける季節の恋みくじ｜恋ことみくじ",
    description:
      "クリスマス占いは、12月20日〜25日だけ引ける無料のクリスマス恋みくじです。バレンタイン・さくら・七夕・ハロウィンも期間限定で引けます。登録不要で、結果はこの端末だけに保存されます。",
  }, OG_PAGES["season"]);
}

export default function SeasonPage() {
  // Build-day snapshot for the static HTML; SeasonGate recomputes the real
  // current/next season in the browser.
  const season = currentSeason();
  const next = nextSeason();
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">クリスマス占い</span>
          季節の恋みくじは5つの期間だけ引けます
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          クリスマス占いは、12月20日から25日まで引ける無料のクリスマス恋みくじです。名前も生年月日も聞かず、ボタンを押すだけで引けます。
        </p>
        <p className="text-sm text-muted">
          このページでは、バレンタイン・さくら・七夕・ハロウィン・クリスマスの5つの季節恋みくじを、決まった期間だけ引けます。先に
          <a href="#kikan" className="font-bold text-primary-text underline underline-offset-4">
            5つの季節と引ける期間
          </a>
          を見てから引くこともできます。
        </p>
      </header>
      <SeasonGate
        messages={MESSAGES}
        initialSeason={season}
        initialNext={{ id: next.id, daysLeft: next.daysLeft }}
      />
      <SeasonContent />
    </div>
  );
}
