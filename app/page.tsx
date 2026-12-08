import type { Metadata } from "next";
import DrawStartLink from "@/components/DrawStartLink";
import InstallPrompt from "@/components/InstallPrompt";
import { CalendarIcon, OmikujiIcon } from "@/components/icons";
import { featureNav } from "@/components/nav-items";
import Link from "next/link";
import { daysUntilTaian, getRokuyo } from "@/lib/calendar";
import { getTodayDrawCount } from "@/lib/stats";
import { formatJaDate, fortuneDay } from "@/lib/time";

// Date, 大安 countdown and counter change every day, so render on each request
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "恋ことみくじ｜一日ひとつ、やさしい恋みくじ",
  description:
    "恋ことみくじは、いまの恋の状況に合わせて一日ひとつ引ける無料の恋みくじです。今日の言葉とラッキーアクションで、あなたの恋をそっと応援します。",
  alternates: { canonical: "/" },
};

const steps = [
  { title: "いまの恋をえらぶ", text: "片思い・返信待ちなど、今の状況を教えてください。" },
  { title: "みくじ箱をふる", text: "心の中で願いごとをしながら、そっとひいてみましょう。" },
  { title: "今日の言葉を受けとる", text: "メッセージとラッキーアクションで、恋の一歩を後押しします。" },
];

function formatCount(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export default async function Home() {
  // The fortune day (resets at 04:00 JST), same as the draw, counter and result page
  const today = fortuneDay();
  const rokuyo = getRokuyo(today);
  const taianIn = daysUntilTaian(today);
  const drawCount = await getTodayDrawCount();

  return (
    <div className="mx-auto flex max-w-[480px] flex-col gap-10 px-4 pb-6 pt-6">
      {/* Hero: everything needed is visible on the first screen of a phone */}
      <section className="flex flex-col items-center gap-5 text-center" aria-labelledby="hero-title">
        <p className="rounded-full border border-line bg-surface px-4 py-1 text-sm text-muted-2">
          <time dateTime={today}>{formatJaDate(today)}</time>
          {rokuyo && <span className="ml-2">{rokuyo}</span>}
        </p>

        <h1 id="hero-title" className="text-[1.75rem] font-extrabold leading-snug">
          恋みくじで、
          <br />
          いまの恋にやさしい一言を
        </h1>

        <p className="text-muted">
          一日ひとつ引ける、無料の恋みくじ。
          <br />
          今日のあなたに届く言葉をお渡しします。
        </p>

        <DrawStartLink
          href="/draw"
          source="home"
          className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          恋みくじをひく
        </DrawStartLink>

        {/* Today info: fixed sizes so nothing shifts while loading (CLS) */}
        <dl className="grid w-full grid-cols-2 gap-3">
          <div className="flex min-h-24 flex-col items-center justify-center rounded-card border border-line bg-soft px-2 py-3">
            <dt className="flex items-center gap-1 text-xs text-muted-2">
              <CalendarIcon className="h-4 w-4" />
              {taianIn === 0 ? "今日は" : "次の大安まで"}
            </dt>
            <dd className="font-display text-xl font-extrabold text-primary-text">
              {taianIn === null ? "—" : taianIn === 0 ? "大安" : `あと${taianIn}日`}
            </dd>
          </div>
          <div className="flex min-h-24 flex-col items-center justify-center rounded-card border border-line bg-soft px-2 py-3">
            <dt className="text-xs text-muted-2">今日ひかれた恋みくじ</dt>
            <dd className="font-display text-xl font-extrabold text-primary-text">
              {drawCount === null ? "—" : `${formatCount(drawCount)}枚`}
            </dd>
          </div>
        </dl>
        <InstallPrompt />
      </section>

      {/* How it works (also gives Google real text about the page) */}
      <section className="flex flex-col gap-4" aria-labelledby="how-title">
        <h2 id="how-title" className="text-center text-xl font-semibold">
          恋ことみくじの引き方
        </h2>
        <ol className="flex flex-col gap-3">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="flex items-start gap-4 rounded-card border border-line bg-surface p-4"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-display font-extrabold text-primary-text"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div>
                <p className="font-bold">{s.title}</p>
                <p className="text-sm text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="text-center text-sm text-muted">
          恋みくじは一日一回。毎朝4時に新しいみくじに変わります。
        </p>
      </section>

      {/* Other free things to enjoy (no login, nothing locked) */}
      <section className="flex flex-col gap-4" aria-labelledby="more-title">
        <h2 id="more-title" className="text-center text-xl font-semibold">
          ほかにも、こんな楽しみかた
        </h2>
        <ul className="grid grid-cols-2 gap-3">
          {featureNav.map(({ href, label, text }) => (
            <li key={href} className="last:odd:col-span-2">
              <Link
                href={href}
                prefetch={false}
                className="flex h-full min-h-24 flex-col gap-1 rounded-card border border-line bg-surface p-3 transition-colors hover:bg-soft"
              >
                <span className="text-sm font-bold text-primary-text">{label}</span>
                <span className="text-xs text-muted">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-center text-sm">
          <Link href="/about-mikuji" prefetch={false} className="text-primary-text underline underline-offset-4">
            恋ことみくじのしくみ
          </Link>
          <span className="text-muted">（ぜんぶ無料・登録なし）</span>
        </p>
      </section>
    </div>
  );
}
