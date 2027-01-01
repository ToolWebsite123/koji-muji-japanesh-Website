import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import KetsuekiContent from "@/components/KetsuekiContent";
import Kotori from "@/components/Kotori";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import KetsuekiTool from "./KetsuekiTool";

export const dynamic = "force-static";

// Main keyword 血液型相性 (Phase A).
export function generateMetadata(): Metadata {
  return withSeo("/ketsueki", {
    title: "血液型相性｜ふたりの血液型で見る無料診断｜恋ことみくじ",
    description:
      "血液型相性は、ふたりの血液型を選ぶだけで読める無料の相性診断です。A型・B型・O型・AB型の全10ペアの読みものつき。登録不要で、選んだ血液型は送信されません。",
  }, OG_PAGES["ketsueki"]);
}

export default function KetsuekiPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "血液型相性" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">血液型相性</span>
          ふたりの血液型で見る相性
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          血液型相性は、あなたと気になる人の血液型を選ぶだけで読める、無料の相性診断です。全10ペアの読みものを用意しました。登録もログインもいりません。
        </p>
      </header>
      <KetsuekiTool />
      <KetsuekiContent />
    </div>
  );
}
