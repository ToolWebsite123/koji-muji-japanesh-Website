import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import TanjoubiContent, { TANJOUBI_DESCRIPTION, TANJOUBI_TITLE } from "@/components/TanjoubiContent";
import TanjoubiTool from "@/components/TanjoubiTool";
import GuideVideo from "@/components/GuideVideo";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

// Prerendered once at build time and edge-cached; the tool is a client
// component, input stays in the browser only.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/tanjoubi", {
    title: TANJOUBI_TITLE,
    description: TANJOUBI_DESCRIPTION,
  }, OG_PAGES["tanjoubi"]);
}

export default function TanjoubiPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "誕生日占い" }]} />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">誕生日占い</span>
          星座で見る恋愛の傾向とアドバイス
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          誕生日占いは、誕生日の月と日だけで12星座の恋愛の傾向とアドバイスが分かる無料の占いです。年は聞かず、入力はこの端末の中だけに保存されます。同じ誕生日なら、いつ見ても同じ結果が表示されます。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            誕生日の月と日を選ぶと、あなたの星座、恋愛の傾向、強み、気をつけたいこと、アドバイスが表示されます。12星座すべての解説と星座同士の相性表もこのページで読めます。誕生日占いは楽しみながら読むやさしい目安で、性格や恋の結果を決めるものではありません。
          </p>
        </div>
        <TanjoubiTool />
      </header>
      <GuideVideo slug="tanjoubi-seiza" />
      <TanjoubiContent />
    </div>
  );
}
