import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import TarotContent, { TAROT_DESCRIPTION, TAROT_TITLE } from "@/components/TarotContent";
import TarotTool from "@/components/TarotTool";
import GuideVideo from "@/components/GuideVideo";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

// Prerendered once at build time and edge-cached; the draw itself is a
// client component and runs entirely in the browser (no input, no storage).
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/tarot", {
    title: TAROT_TITLE,
    description: TAROT_DESCRIPTION,
  }, OG_PAGES["tarot"]);
}

export default function TarotPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "恋愛タロット" }]} />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">恋愛タロット</span>
          片思いと相手の気持ちを引く無料タロット
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          恋愛タロットは、大アルカナ22枚から今日の恋のカードを引く無料のタロットです。片思いタロットとして1枚引きで今日の気持ちを整えたり、相手の気持ちをみる3枚引きで三つの角度から想像を広げたりできます。登録も入力も不要で、結果はこの端末の中だけで作られます。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            1枚引きは今日の恋の空気と小さな一歩を、3枚引きは相手の今日の気分・あなたへの見え方・あなたの次の一歩を受け取る引き方です。どちらも無料で、全22枚の正位置・逆位置の意味はこのページの下で読めます。タロットは楽しみながら読むやさしい目安で、相手の本心や未来を決めるものではありません。
          </p>
        </div>
        <TarotTool />
      </header>
      <GuideVideo slug="tarot" />
      <TarotContent />
    </div>
  );
}
