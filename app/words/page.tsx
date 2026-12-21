import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import WordsContent from "@/components/WordsContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import { LOVE_WORDS } from "@/lib/words";
import WordList from "./WordList";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Meta + body from the SEO process doc (2026-12-20), sections 6-9.
export function generateMetadata(): Metadata {
  return withSeo("/words", {
    title: "恋愛用語｜胸キュン・脈あり・既読スルー37語の意味｜恋ことみくじ",
    description:
      "恋愛用語37語の意味を、気持ち・恋の状況・連絡・SNS・おみくじ・暦の4つに分けてやさしく解説します。胸キュンや脈あり、既読スルー、大安まで読み方と小さなヒントつき。登録不要で無料です。",
  }, OG_PAGES["words"]);
}

export default function WordsPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "恋愛用語" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">恋愛用語</span>
          {LOVE_WORDS.length}語の意味をやさしく解説
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          恋愛用語は、胸キュンや脈あり、既読スルーのような、恋をしていると出会う言葉のことです。このページでは恋愛の言葉の意味を
          {LOVE_WORDS.length}語、読み方と小さなヒントつきで紹介します。
        </p>
        <p className="text-sm text-muted">
          気持ち、恋の状況、連絡・SNS、おみくじ・暦の4つのカテゴリに分かれています。まずは
          <a href="#ichiran" className="font-bold text-primary-text underline underline-offset-4">
            {LOVE_WORDS.length}語の一覧
          </a>
          で、知りたい言葉があるか確かめてください。
        </p>
      </header>
      <div className="mx-auto w-full max-w-[960px]">
        <WordList words={LOVE_WORDS} />
      </div>
      <WordsContent />
    </div>
  );
}
