import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import SoulmateContent from "@/components/SoulmateContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import SoulmateApp from "./SoulmateApp";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Meta + body from the SEO process doc (2026-12-20), sections 6-9.
export function generateMetadata(): Metadata {
  return withSeo("/soulmate", {
    title: "運命の人占い｜ニックネームと誕生日でソウルメイト診断｜恋ことみくじ",
    description:
      "運命の人占いは、ふたりのニックネームと誕生日（月・日）だけでソウルメイト度がわかる無料のソウルメイト診断です。生まれた年は聞かず、入力は送信されません。登録不要で何度でも診断できます。",
  }, OG_PAGES["soulmate"]);
}

export default function SoulmatePage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "運命の人占い" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">運命の人占い</span>
          ソウルメイト度を無料で診断
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          運命の人占いは、あなたと気になる人のニックネームと誕生日（月・日）だけで、ふたりのソウルメイト度がわかる無料のソウルメイト診断です。本名も生まれた年も聞かず、入力はどこにも送信されません。
        </p>
        <p className="text-sm text-muted">
          結果では、ソウルメイト度のパーセントと、ふたりを表すタイトル、星座と元素の組み合わせの言葉が表示されます。先に
          <a href="#kekka" className="font-bold text-primary-text underline underline-offset-4">
            結果の5つのタイトル
          </a>
          を見てから診断することもできます。
        </p>
      </header>
      <div className="mx-auto w-full max-w-[640px]">
        <SoulmateApp />
      </div>
      <SoulmateContent />
    </div>
  );
}
