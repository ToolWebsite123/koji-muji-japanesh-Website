import type { Metadata } from "next";
import CalendarContent from "@/components/CalendarContent";
import DrawStartLink from "@/components/DrawStartLink";
import { CalendarIcon, OmikujiIcon } from "@/components/icons";
import { daysUntilTaian, getEventLabel, getRokuyo } from "@/lib/calendar";
import { withSeo } from "@/lib/seo";
import { formatJaDate, fortuneDay } from "@/lib/time";
import CalendarView from "./CalendarView";

// Today's date and upcoming 大安 list change every day in JST
export const dynamic = "force-dynamic";

// Meta + body from the owner's doc (2026-12-20), sections 6-8.
export function generateMetadata(): Promise<Metadata> {
  return withSeo("/calendar", {
    title: "大安カレンダー｜今日の六曜と次の大安・六曜の意味｜恋ことみくじ",
    description:
      "大安カレンダー｜今日の六曜と次の大安まであと何日かがひと目でわかる六曜カレンダー。今月と来月の大安一覧、大安とは何か、六曜の意味と決まり方、大安の告白やデートの考え方までまとめました。",
  });
}

export default function CalendarPage() {
  const today = fortuneDay(); // same day as the draw and the home page (changes at 4:00 JST)
  const rokuyo = getRokuyo(today);
  const taianIn = daysUntilTaian(today);
  const todayEvent = getEventLabel(today);

  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-1 text-sm text-muted-2">
          <CalendarIcon className="h-4 w-4 text-primary" />
          <time dateTime={today}>{formatJaDate(today)}</time>
          {rokuyo && <span className="font-bold text-primary-text">{rokuyo}</span>}
          {todayEvent && (
            <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-on-gold">{todayEvent}</span>
          )}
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
            {taianIn === null ? "「次の大安まで あと◯日」" : taianIn === 0 ? "「今日は大安です」" : `「次の大安まで あと${taianIn}日」`}
          </strong>
          と表示しています。
          <a href="#korekara" className="font-bold text-primary-text underline underline-offset-4">
            今月と来月の大安一覧を見る
          </a>
        </p>
        <div className="rounded-card border border-line bg-soft px-6 py-3">
          <p className="text-xs text-muted-2">{taianIn === 0 ? "今日は吉日" : "次の大安まで"}</p>
          <p className="font-display text-xl font-extrabold text-primary-text">
            {taianIn === null ? "—" : taianIn === 0 ? "今日は大安です" : `あと${taianIn}日`}
          </p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[760px]">
        <CalendarView today={today} />
      </div>

      <CalendarContent today={today} />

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
