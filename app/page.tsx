import type { Metadata } from "next";
import DrawStartLink from "@/components/DrawStartLink";
import HeroScene from "@/components/HeroScene";
import HeroSlip from "@/components/HeroSlip";
import HomeContent from "@/components/HomeContent";
import { OmikujiIcon } from "@/components/icons";
import { getRokuyo } from "@/lib/calendar";
import { withSeo } from "@/lib/seo";
import { formatJaDate, fortuneDay } from "@/lib/time";

// The fortune day changes daily, so render on each request
export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return withSeo("/", {
    // No accuracy claim in the title: the content itself says results are
    // entertainment, not a prediction (audit issue 15). Keywords kept.
    title: "恋みくじ｜無料の恋愛おみくじ診断｜恋ことみくじ",
    description:
      "恋みくじ｜無料で一日ひとつ引ける恋愛おみくじ診断。いまの恋の状況に合わせた言葉と解説、次の一歩が届きます。大安の日は大吉が出やすく、会員登録なしでスマホから今日の恋みくじを引けます。",
  });
}


export default function Home() {
  // The fortune day (resets at 04:00 JST), same as the draw, counter and result page
  const today = fortuneDay();
  const rokuyo = getRokuyo(today);

  return (
    <>
      {/* Hero: aurora light + 青海波 pattern (light/dark theme) with ことり (original, no photo) */}
      <section aria-labelledby="hero-title" className="night-tokens relative overflow-hidden">
        <HeroScene />
        <div className="relative mx-auto grid max-w-[1920px] items-center gap-4 px-4 pb-14 pt-6 md:min-h-[440px] md:grid-cols-[1.25fr_1fr] md:gap-6 md:px-8 xl:gap-12 md:pb-16 md:pt-8">
          <div className="flex flex-col items-center gap-5 text-center md:items-start md:text-left">
            <p className="rounded-full border border-line bg-surface/70 px-4 py-1 text-sm text-muted-2 backdrop-blur">
              <time dateTime={today}>{formatJaDate(today)}</time>
              {rokuyo && <span className="ml-2">{rokuyo}</span>}
            </p>

            <h1 id="hero-title" className="font-display text-[2.35rem] font-extrabold leading-[1.25] tracking-wider md:text-[3.7rem]">
              <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">恋みくじ</span>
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

            <p className="max-w-xl text-sm leading-7 text-muted md:text-base md:leading-8">
              恋ことみくじは、いまの恋の状況に合わせて一日ひとつ引ける無料の恋みくじです。片思い、両思いかも、復縁したいなど17の状況から選ぶと、ことりが恋文の形で今日の言葉を届けます。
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
          </div>

          <div className="hero-slip-wrap relative flex justify-center pt-8 md:py-0">
            <span className="hero-rays" aria-hidden="true" />
            <span className="hero-halo" aria-hidden="true" />
            <span className="hero-halo-dash" aria-hidden="true" />
            <HeroSlip />
          </div>

          {/* vertical line of text on the right edge (wide screens) */}
          <p className="hero-vertical absolute right-2 top-10 hidden md:flex" aria-hidden="true">
            ことりが、今日の恋文を運びます。
          </p>
        </div>
        {/* Soft wave into the page */}
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-8 w-full md:h-12" aria-hidden="true">
          <path d="M0 40 C 200 0, 400 60, 600 30 S 1000 10, 1200 36 L1200 60 L0 60 Z" fill="var(--color-bg)" />
        </svg>
      </section>

      <HomeContent />
    </>
  );
}
