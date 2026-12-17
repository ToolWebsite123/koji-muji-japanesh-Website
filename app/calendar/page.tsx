import type { Metadata } from "next";
import Link from "next/link";
import DrawStartLink from "@/components/DrawStartLink";
import { CalendarIcon, OmikujiIcon } from "@/components/icons";
import {
  daysUntilTaian,
  getEventLabel,
  getRokuyo,
  getUpcomingTaian,
  ROKUYO,
  ROKUYO_GUIDE,
} from "@/lib/calendar";
import { SITE_NAME } from "@/lib/site";
import { formatJaDate, fortuneDay } from "@/lib/time";
import CalendarView from "./CalendarView";

// Today's date and upcoming 大安 list change every day in JST
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `大安・六曜カレンダー｜${SITE_NAME}`,
  description:
    "2026年〜2028年の大安・六曜カレンダー。恋みくじで大吉が出やすい大安の日や、バレンタイン・七夕などの特別な日をひと目で確認できます。",
  alternates: { canonical: "/calendar" },
};

export default function CalendarPage() {
  const today = fortuneDay(); // same day as the draw and the home page (changes at 4:00 JST)
  const rokuyo = getRokuyo(today);
  const taianIn = daysUntilTaian(today);
  const todayEvent = getEventLabel(today);
  const upcoming = getUpcomingTaian(today, 5);

  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-8 px-4 py-6">
      <header className="flex flex-col gap-3 text-center">
        <p className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-1 text-sm text-muted-2">
          <CalendarIcon className="h-4 w-4 text-primary" />
          <time dateTime={today}>{formatJaDate(today)}</time>
          {rokuyo && <span className="font-bold text-primary-text">{rokuyo}</span>}
          {todayEvent && (
            <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-on-gold">{todayEvent}</span>
          )}
        </p>

        <h1 className="text-2xl font-extrabold">大安・六曜カレンダー</h1>
        <p className="text-sm text-muted">
          恋みくじを引く日や、想いを伝える日の目安に使える六曜カレンダーです。大安の日は「大吉」がぐっと出やすくなります。
        </p>

        <div className="rounded-card border border-line bg-soft px-4 py-3">
          <p className="text-xs text-muted-2">{taianIn === 0 ? "今日は吉日" : "次の大安まで"}</p>
          <p className="font-display text-xl font-extrabold text-primary-text">
            {taianIn === null ? "—" : taianIn === 0 ? "今日は大安です" : `あと${taianIn}日`}
          </p>
        </div>
      </header>

      <CalendarView today={today} />

      {/* Upcoming 大安 list */}
      <section aria-labelledby="upcoming-taian-title" className="flex flex-col gap-3">
        <h2 id="upcoming-taian-title" className="text-xl font-semibold">
          これからの大安
        </h2>
        <ul className="flex flex-col gap-2">
          {upcoming.map((item) => (
            <li
              key={item.date}
              className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface px-4 py-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <time dateTime={item.date} className="font-display font-bold">
                  {formatJaDate(item.date)}
                </time>
                {item.eventLabel && (
                  <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-on-gold">
                    {item.eventLabel}
                  </span>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-soft px-3 py-1 text-xs font-bold text-primary-text">
                {item.daysAhead === 0 ? "今日" : `あと${item.daysAhead}日`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Brief Rokuyo guide */}
      <section aria-labelledby="rokuyo-guide-title" className="flex flex-col gap-3">
        <h2 id="rokuyo-guide-title" className="text-xl font-semibold">
          六曜（ろくよう）の意味
        </h2>
        <dl className="flex flex-col gap-2">
          {ROKUYO.map((name) => {
            const info = ROKUYO_GUIDE[name];
            return (
              <div key={name} className="rounded-card border border-line bg-surface p-4">
                <dt className="flex items-baseline gap-2 font-display font-bold">
                  <span className={name === "大安" ? "text-primary-text" : "text-ink"}>{name}</span>
                  <span className="text-xs font-normal text-muted">（{info.reading}）</span>
                </dt>
                <dd className="mt-1 text-sm text-muted">{info.summary}</dd>
              </div>
            );
          })}
        </dl>
        <p className="text-xs text-muted">
          ※ 六曜は日々の気分を整えるための目安です。仏滅や大凶の日でも、自分をいたわる大切な一日にできます。おみくじは毎朝4時（日本時間）に切り替わります。
        </p>
      </section>

      {/* Primary CTA */}
      <div className="flex flex-col gap-3">
        <DrawStartLink
          href="/draw"
          prefetch={false}
          source="calendar"
          className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          今日の恋みくじをひく
        </DrawStartLink>
        <p className="text-center text-xs text-muted">
          大安のしくみについては{" "}
          <Link href="/faq" prefetch={false} className="text-primary-text underline underline-offset-4">
            よくある質問
          </Link>{" "}
          もご覧ください。
        </p>
      </div>
    </div>
  );
}

