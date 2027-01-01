import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import SignsLineContent, { SIGNS_LINE_DESCRIPTION, SIGNS_LINE_TITLE } from "@/components/SignsLineContent";
import SignsVariantCheck from "@/components/SignsVariantCheck";
import { LINE_SIGNS } from "@/lib/signs-variants";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

// Prerendered once at build time and edge-cached; the check runs only in
// the browser and answers are never sent or saved.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/signs/line", {
    title: SIGNS_LINE_TITLE,
    description: SIGNS_LINE_DESCRIPTION,
  }, OG_PAGES["signs-line"]);
}

export default function SignsLinePage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "脈ありサインチェック", href: "/signs" },
          { name: "脈あり LINEサイン" },
        ]}
      />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">脈あり LINEサイン</span>
          10問のLINE脈ありチェック
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          脈あり LINEサインは、気になる相手とのLINEを思い出しながら10個の質問に「はい」か「いいえ」で答えるだけの、無料のチェックです。登録はいらず、答えはこの画面の中だけで使われ、どこにも送られません。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            LINEの脈ありサインは、返信の速さより、相手から話題が始まること、質問が返ってくること、遅れても返信が戻ってくること、「今度」の話が具体的に進むことです。既読スルーやスタンプだけでは決められません。
          </p>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[560px]">
        <SignsVariantCheck idPrefix="signs-line" variant={LINE_SIGNS} nextHref="/kataomoi" nextLabel="片思い占いへ" />
      </div>
      <SignsLineContent />
    </div>
  );
}
