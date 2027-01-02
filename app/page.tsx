import type { Metadata } from "next";
import DrawStartLink from "@/components/DrawStartLink";
import HomeContent from "@/components/HomeContent";
import { OmikujiIcon } from "@/components/icons";
import { TodayRokuyo } from "@/components/TodayDate";
import { withSeo } from "@/lib/seo";

// Prerendered once and edge-cached. The date/六曜 pill carries no date in
// the static HTML; TodayRokuyo fills in the real fortune day in the
// browser (components/TodayDate.tsx), so a cached copy is never stale.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/", {
    // No accuracy claim in the title: the content itself says results are
    // entertainment, not a prediction (audit issue 15). Keywords kept.
    title: "恋みくじ｜無料の恋愛おみくじ診断｜恋ことみくじ",
    description:
      "無料で一日ひとつ引ける恋みくじ。427通りの言葉を17の恋の状況に合わせて届けます。解説と次の一歩つき、大安の日は大吉が出やすく、会員登録なしで引けます。",
    // hreflang pair with the English explainer (app/en/page.tsx carries the
    // same set; x-default is the Japanese home, the site's main language)
    alternates: { languages: { ja: "/", en: "/en", "x-default": "/" } },
  });
}


export default function Home() {

  return (
    <>
      {/* Mobile sizes is capped at 45vw on purpose: the hero is a soft illustration under a gradient, so ~1.4x DPR is enough and a high-DPR phone picks the 600w/42KB variant instead of the 1600w/223KB file (audit H10, mobile LCP). Desktop keeps 100vw, unchanged. */}
      <link rel="preload" as="image" href="/images/hero-home.webp" imageSrcSet="/images/hero-home-600.webp 600w, /images/hero-home-900.webp 900w, /images/hero-home.webp 1600w" imageSizes="(max-width: 767px) 45vw, 100vw" fetchPriority="high" />
      {/* Hero: generated shrine omikuji-box illustration, text over a gradient on the left */}
      <section aria-labelledby="hero-title" className="night-tokens relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- static hero art, srcSet sized by hand */}
        <img
          src="/images/hero-home.webp"
          srcSet="/images/hero-home-600.webp 600w, /images/hero-home-900.webp 900w, /images/hero-home.webp 1600w"
          sizes="(max-width: 767px) 45vw, 100vw"
          width={1600}
          height={761}
          alt="おみくじ箱の中から、光るみくじ紙を持って顔を出すことりのイラスト"
          fetchPriority="high"
          className="hero-photo absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-photo-overlay absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1920px] px-4 pb-44 pt-6 md:min-h-[480px] md:px-8 md:pb-20 md:pt-10">
          <div className="flex max-w-2xl flex-col items-center gap-5 text-center md:items-start md:text-left">
            <p className="rounded-full border border-line bg-surface/70 px-4 py-1 text-sm text-muted-2 backdrop-blur">
              <TodayRokuyo />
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
