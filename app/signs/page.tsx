import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import SignsContent from "@/components/SignsContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import SignsCheck from "./SignsCheck";
import GuideVideo from "@/components/GuideVideo";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Meta + body from the owner's doc (2026-12-20), sections 6-9.
export function generateMetadata(): Metadata {
  return withSeo("/signs", {
    title: "脈あり診断｜10問の脈ありサインチェック（無料・登録なし）｜恋ことみくじ",
    description:
      "脈あり診断を10問の「はい・いいえ」で無料チェック。答えはどこにも送られません。脈ありサインと脈なしサイン、男性・女性の違い、LINEの見かた、脈なしから脈ありへの一歩までやさしく解説します。",
  }, OG_PAGES["signs"]);
}

export default function SignsPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "脈ありサインチェック" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">脈あり診断</span>
          10問の脈ありサインチェック
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          恋ことみくじの脈あり診断は、気になる相手を思いうかべて10個の質問に「はい」か「いいえ」で答えるだけの、無料の脈ありサインチェックです。登録はいらず、答えはこの画面の中だけで使われ、どこにも送られません。
        </p>
        <p className="text-sm text-muted">
          結果は、見つかったサインの数（0〜10個）と、4つの段階のどれに近いか、次にできる3つのアドバイスで表示されます。
          <a href="#kekka" className="font-bold text-primary-text underline underline-offset-4">
            結果の4つの段階を見る
          </a>
        </p>
      </header>
      <div className="mx-auto w-full max-w-[560px]">
        <SignsCheck />
      </div>
      <GuideVideo slug="signs" />
      <SignsContent />
    </div>
  );
}
