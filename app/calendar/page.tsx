import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import CalendarContent from "@/components/CalendarContent";
import DrawStartLink from "@/components/DrawStartLink";
import { CalendarIcon, OmikujiIcon } from "@/components/icons";
import { TaianCountdownBox, TaianCountdownText, TodayRokuyo } from "@/components/TodayDate";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import CalendarView from "./CalendarView";
import GuideVideo from "@/components/GuideVideo";

// Prerendered once and edge-cached. Every today-dependent part (today's
// 六曜, the 大安 countdown, CalendarView's today marker, the 大安 table) is
// absent from the static HTML and rendered in the browser from the real
// fortune day (components/TodayDate.tsx), so a cached copy never shows a
// stale date. The JSON-LD dateModified is the fixed content date
// (lib/content-dates.ts), not today.
export const dynamic = "force-static";

// Meta + body from the owner's doc (2026-12-20), sections 6-8.
export function generateMetadata(): Metadata {
  return withSeo("/calendar", {
    title: "大安カレンダー｜今日の六曜と次の大安・六曜の意味｜恋ことみくじ",
    description:
      "大安カレンダー｜今日の六曜と次の大安まであと何日かがひと目でわかる六曜カレンダー。今月と来月の大安一覧、大安とは何か、六曜の意味と決まり方、大安の告白やデートの考え方までまとめました。",
  }, OG_PAGES["calendar"]);
}

export default function CalendarPage() {

  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "大安・六曜カレンダー" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-1 text-sm text-muted-2">
          <CalendarIcon className="h-4 w-4 text-primary" />
          <TodayRokuyo rokuyoClassName="font-bold text-primary-text" showEvent />
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">大安カレンダー</span>
          恋みくじの六曜カレンダー
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          恋ことみくじの大安カレンダーは、今日の六曜と、次の大安まであと何日かがひと目でわかる無料の六曜カレンダーです。大安の日は恋みくじで大吉が出やすくなるので、告白やデートの日を考えるときの目安にも使えます。
        </p>
        <p className="text-sm text-muted">
          次の大安は、カレンダーの上に
          <strong className="text-primary-text">
            <TaianCountdownText />
          </strong>
          と表示しています。
          <a href="#korekara" className="font-bold text-primary-text underline underline-offset-4">
            今月と来月の大安一覧を見る
          </a>
        </p>
        <TaianCountdownBox />
      </header>

      <div className="mx-auto w-full max-w-[760px]">
        <CalendarView />
      </div>

      <GuideVideo slug="calendar" />
      <CalendarContent />

      <div className="mx-auto w-full max-w-[560px]">
        <DrawStartLink
          href="/draw"
          prefetch={false}
          source="calendar"
          className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          今日の恋みくじをひく
        </DrawStartLink>
      </div>
    </div>
  );
}
