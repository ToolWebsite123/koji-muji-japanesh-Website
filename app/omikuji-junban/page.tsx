import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import OmikujiJunbanContent, { JUNBAN_DESCRIPTION, JUNBAN_TITLE } from "@/components/OmikujiJunbanContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/omikuji-junban", {
    title: JUNBAN_TITLE,
    description: JUNBAN_DESCRIPTION,
  }, OG_PAGES["omikuji-junban"]);
}

export default function OmikujiJunbanPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "おみくじ順番" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">おみくじ順番</span>
          大吉から凶までの意味と読み方
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          おみくじ順番は、大吉がいちばん上で凶がいちばん下、その間に吉・中吉・小吉・末吉などが入る並びのことです。ただし全国共通の公式な順番はなく、吉と中吉の位置などは神社やお寺によって違います。このページでは、よくある並び、半吉・末小吉・平の意味、凶の結び方・持ち帰り方、恋愛・待ち人の読み方までやさしく解説します。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            よくある並びは「大吉 → 吉 → 中吉 → 小吉 → 末吉 → 凶」か「大吉 → 中吉 → 小吉 → 吉 → 末吉 →
            凶」です。吉と中吉の順番は神社によって違い、小吉はどちらの型でも末吉より上です。凶が出ても結んでも持ち帰っても大丈夫で、大切なのは書かれた内容を読むことです。
          </p>
        </div>
      </header>
      <OmikujiJunbanContent />
    </div>
  );
}
