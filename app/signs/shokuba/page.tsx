import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import SignsShokubaContent, { SIGNS_SHOKUBA_DESCRIPTION, SIGNS_SHOKUBA_TITLE } from "@/components/SignsShokubaContent";
import SignsVariantCheck from "@/components/SignsVariantCheck";
import { SHOKUBA_SIGNS } from "@/lib/signs-variants";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

// Prerendered once at build time and edge-cached; the check runs only in
// the browser and answers are never sent or saved.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/signs/shokuba", {
    title: SIGNS_SHOKUBA_TITLE,
    description: SIGNS_SHOKUBA_DESCRIPTION,
  }, OG_PAGES["signs-shokuba"]);
}

export default function SignsShokubaPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "脈ありサインチェック", href: "/signs" },
          { name: "職場 脈ありサイン" },
        ]}
      />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">職場 脈ありサイン</span>
          10問の職場・バイト脈ありチェック
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          職場 脈ありサインは、仕事・バイト・部活で気になる相手を思い浮かべて10個の質問に「はい」か「いいえ」で答えるだけの、無料のチェックです。登録はいらず、答えはこの画面の中だけで使われ、どこにも送られません。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            職場の脈ありサインは、仕事の親切に加えて、用事以外の会話、休憩時間の近さ、シフトや予定への関心、休んだ日の心配など、仕事の枠を少し越えた関わりが重なることです。立場に差がある相手とは、特に慎重に考えてください。
          </p>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[560px]">
        <SignsVariantCheck idPrefix="signs-shokuba" variant={SHOKUBA_SIGNS} nextHref="/signs" nextLabel="脈ありサインへ" />
      </div>
      <SignsShokubaContent />
    </div>
  );
}
