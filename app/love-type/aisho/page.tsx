import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import LoveTypeAishoHubContent, {
  LOVE_TYPE_AISHO_DESCRIPTION,
  LOVE_TYPE_AISHO_TITLE,
} from "@/components/LoveTypeAishoHubContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

// Prerendered once at build time and edge-cached; guide content only.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/love-type/aisho", {
    title: LOVE_TYPE_AISHO_TITLE,
    description: LOVE_TYPE_AISHO_DESCRIPTION,
  }, OG_PAGES["love-type-aisho"]);
}

export default function LoveTypeAishoPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "恋愛タイプ診断", href: "/love-type" },
          { name: "恋愛タイプ相性" },
        ]}
      />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">恋愛タイプ相性</span>
          8タイプ全36ペアの相性一覧
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          恋愛タイプ相性は、恋愛タイプ診断の8つのことりタイプ、全部で36ペアの相性をまとめた無料の一覧です。同じタイプ同士も含め、ペアごとの良さ、すれ違いやすい点、会話のコツ、デートのヒントが読めます。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            相性が悪いと決めつけるペアはありません。どの組み合わせにも良さとすれ違いやすい点があり、違いを知ることが仲良くなるヒントになります。自分のタイプと相手のタイプのペアを選んで読んでください。
          </p>
        </div>
      </header>
      <LoveTypeAishoHubContent />
    </div>
  );
}
