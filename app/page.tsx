import type { Metadata } from "next";
import DrawStartLink from "@/components/DrawStartLink";
import HeroScene from "@/components/HeroScene";
import HeroSlip from "@/components/HeroSlip";
import ShinnenBanner from "@/components/ShinnenBanner";
import InstallPrompt from "@/components/InstallPrompt";
import NextDrawCountdown from "@/components/NextDrawCountdown";
import { CalendarIcon, OmikujiIcon } from "@/components/icons";
import { featureNav } from "@/components/nav-items";
import Link from "next/link";
import { daysUntilTaian, getRokuyo } from "@/lib/calendar";
import { getTodayDrawCount } from "@/lib/stats";
import { formatJaDate, fortuneDay } from "@/lib/time";
import { WORRY_THEMES } from "@/lib/worry";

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
  { title: "ことりが恋文を届ける", text: "封蝋をタップすると、今日のあなたへの恋文がひらきます。" },
  { title: "今日の言葉を受けとる", text: "恋文の言葉とラッキーアクションで、恋の一歩を後押しします。" },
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
    <>
      {/* Hero: aurora light + 青海波 pattern (light/dark theme) with ことり (original, no photo) */}
      <section aria-labelledby="hero-title" className="night-tokens relative overflow-hidden">
        <HeroScene />
        <div className="relative mx-auto grid max-w-6xl items-center gap-4 px-5 pb-14 pt-6 md:min-h-[440px] md:grid-cols-[1.25fr_1fr] md:gap-6 md:pb-16 md:pl-10 md:pr-24 md:pt-8">
          <div className="flex flex-col items-center gap-5 text-center md:items-start md:text-left">
            <p className="rounded-full border border-line bg-surface/70 px-4 py-1 text-sm text-muted-2 backdrop-blur">
              <time dateTime={today}>{formatJaDate(today)}</time>
              {rokuyo && <span className="ml-2">{rokuyo}</span>}
            </p>

            <h1 id="hero-title" className="font-display text-[2.35rem] font-extrabold leading-[1.25] tracking-wider md:text-[3.7rem]">
              <span className="hero-line">
                <span style={{ "--d": "0ms" } as React.CSSProperties}>
                  いまの<span className="hero-accent-word">恋</span>に、
                </span>
              </span>
              <span className="hero-line">
                <span style={{ "--d": "180ms" } as React.CSSProperties}>
                  やさしい<span className="hero-shine">一言</span>を。
                </span>
              </span>
            </h1>

            {/* gold cord with a small heart knot (our own 水引-style line) */}
            <svg viewBox="0 0 420 40" className="hero-cord -mt-2 h-7 w-[17rem] md:h-9 md:w-[26rem]" aria-hidden="true" focusable="false">
              <path d="M4 26 C 90 40, 200 36, 300 20 S 380 6, 416 12" pathLength="1" fill="none" style={{ stroke: "var(--stroke)" }} strokeWidth="2" strokeLinecap="round" />
              <g transform="translate(318 17)" className="hero-knot">
                <path d="M0 9 C-7 4 -10 0 -10 -3 C-10 -7 -7 -9 -4.5 -9 C-2.5 -9 -0.8 -7.8 0 -6 C0.8 -7.8 2.5 -9 4.5 -9 C7 -9 10 -7 10 -3 C10 0 7 4 0 9 Z" fill="none" style={{ stroke: "var(--hero-accent)" }} strokeWidth="2" />
                <circle r="2.4" style={{ fill: "var(--hero-accent)" }} />
              </g>
            </svg>

            <p className="text-sm tracking-[0.18em] text-muted md:text-base">
              一日ひとつ、無料の恋みくじ。
              <br />
              ことりが、今日のあなたへ恋文を届けます。
            </p>

            <DrawStartLink
              href="/draw"
              source="home"
              className="hero-cta tap group flex w-full items-center justify-center gap-3 rounded-full px-10 py-4 text-lg font-bold tracking-[0.2em] text-white md:w-[24rem]"
            >
              <OmikujiIcon className="h-6 w-6" />
              恋みくじをひく
              <svg viewBox="0 0 12 12" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true">
                <path d="M4 2 L8 6 L4 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </DrawStartLink>
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-2 md:justify-start" aria-label="恋ことみくじの約束">
              {["無料", "登録なし", "一日ひとつ"].map((t) => (
                <li key={t} className="flex items-center gap-1">
                  <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
                    <path d="M2 6.5 L5 9 L10 3" fill="none" style={{ stroke: "var(--hero-accent)" }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-slip-wrap relative flex justify-center pt-8 md:py-0">
            <span className="hero-rays" aria-hidden="true" />
            <span className="hero-halo" aria-hidden="true" />
            <span className="hero-halo-dash" aria-hidden="true" />
            <HeroSlip />
          </div>

          {/* vertical line of text on the right edge (wide screens) */}
          <p className="hero-vertical absolute right-6 top-10 hidden md:flex" aria-hidden="true">
            ことりが、今日の恋文を運びます。
          </p>
        </div>
        {/* Soft wave into the page */}
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-8 w-full md:h-12" aria-hidden="true">
          <path d="M0 40 C 200 0, 400 60, 600 30 S 1000 10, 1200 36 L1200 60 L0 60 Z" fill="var(--color-bg)" />
        </svg>
      </section>

    <div className="mx-auto flex max-w-[720px] flex-col gap-10 px-4 pb-6 pt-6">
      <ShinnenBanner />
      <section className="below-fold flex flex-col items-center gap-5 text-center" aria-label="今日のようす">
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
      <section className="below-fold flex flex-col gap-4" aria-labelledby="how-title">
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
        <NextDrawCountdown />
      </section>

      {/* Worry-theme guidance, by current love situation */}
      <section className="below-fold flex flex-col gap-4" aria-labelledby="worry-title">
        <h2 id="worry-title" className="text-center text-xl font-semibold">
          いまの気持ちから読む
        </h2>
        <ul className="flex flex-wrap justify-center gap-2">
          {WORRY_THEMES.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/worry/${t.slug}`}
                prefetch={false}
                className="tap flex items-center rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold transition-colors hover:bg-soft"
              >
                {t.title.replace("のあなたへ", "")}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Other free things to enjoy (no login, nothing locked) */}
      <section className="below-fold flex flex-col gap-4" aria-labelledby="more-title">
        <h2 id="more-title" className="text-center text-xl font-semibold">
          ほかにも、こんな楽しみかた
        </h2>
        <ul className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3">
          {featureNav.map(({ href, label, text }) => (
            <li key={href} className="last:col-span-2 sm:last:col-span-1">
              <Link
                href={href}
                prefetch={false}
                className="flex h-full min-h-24 flex-col gap-1 rounded-card border border-line bg-surface p-3 transition-colors hover:bg-soft"
              >
                <span className="flex items-start justify-between gap-2 text-sm font-bold text-primary-text">
                  {label}
                  <span aria-hidden="true" className="shrink-0 text-muted">→</span>
                </span>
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
    </>
  );
}
