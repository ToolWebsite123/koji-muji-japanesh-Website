import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import AishoContent from "@/components/AishoContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import AishoApp from "./AishoApp";
import GuideSteps from "@/components/GuideSteps";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Meta + body from the owner's doc (2026-12-20), sections 6-8.
export function generateMetadata(): Metadata {
  return withSeo("/aisho", {
    title: "相性占い｜ニックネームで無料の恋愛相性診断（生年月日は任意）｜恋ことみくじ",
    description:
      "相性占い｜ふたりのニックネーム（生年月日は任意）で、今日の恋愛の相性を無料で診断。生まれた季節と会話・気持ち・距離のリズム、解説と次の一歩が届きます。登録不要で、名前と生年月日は端末の外に出ません。",
  }, OG_PAGES["aisho"]);
}

export default function AishoPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "ふたり相性みくじ（相性占い）" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">相性占い</span>
          ふたり相性みくじ
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          ふたり相性みくじは、ふたりのニックネーム（生年月日は任意）から今日の相性を占う、無料の相性占いです。片思いの相手でも、付き合っている彼氏や彼女でも、ニックネームを入れるだけで30秒ほどで結果が出ます。
        </p>
        <p className="text-sm text-muted">相性みくじをひく：生年月日は空のままでも占えます。入れると、ふたりの生まれた季節とリズムも合わせて見ます。</p>
      </header>
      <div className="mx-auto w-full max-w-[560px]">
        <AishoApp />
      </div>
      <nav aria-label="ほかの相性の見方" className="mx-auto flex w-full max-w-[960px] flex-wrap justify-center gap-2">
        {[["/aisho/gogyo","五行相性"],["/aisho/seimei","姓名相性"],["/aisho/kyusei","九星相性"],["/aisho/suuhi","数秘相性"],["/ketsueki","血液型相性"]].map(([href,label])=>(
          <Link key={href} href={href} prefetch={false} className="tap rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold">{label}</Link>
        ))}
      </nav>
      <GuideSteps slug="aisho" />
      <AishoContent />
    </div>
  );
}
