import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import LoveTypeContent from "@/components/LoveTypeContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import LoveTypeApp from "./LoveTypeApp";
import GuideSteps from "@/components/GuideSteps";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Meta + body from the owner's SEO process doc (2026-12-20), sections 6-9.
export function generateMetadata(): Metadata {
  return withSeo("/love-type", {
    title: "恋愛タイプ診断｜12問でわかる8つの恋愛タイプ（無料）｜恋ことみくじ",
    description:
      "恋愛タイプ診断は12問に答えるだけの無料の恋愛診断テストです。行動・言葉・距離の3つの軸から8つの恋愛タイプを判定し、恋の傾向と小さな一歩がわかります。登録不要で答えは送信されません。",
  }, OG_PAGES["love-type"]);
}

export default function LoveTypePage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "恋愛タイプ診断" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">恋愛タイプ診断</span>
          12問でわかる、あなたの恋のかたち
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          恋愛タイプ診断は、12の質問に答えるだけで、8つの恋愛タイプからあなたの恋のかたちがわかる無料の恋愛診断テストです。名前や生年月日は聞かず、答えはどこにも送信されません。
        </p>
        <p className="text-sm text-muted">
          結果では、タイプの名前と説明、恋のいいところ3つ、ことりからのひとこと、相性のいいタイプが表示されます。
          <a href="#kekka" className="font-bold text-primary-text underline underline-offset-4">
            8つの恋愛タイプを先に見る
          </a>
        </p>
      </header>
      <div className="mx-auto w-full max-w-[560px]">
        <LoveTypeApp />
      </div>
      <GuideSteps slug="love-type" />
      <LoveTypeContent />
    </div>
  );
}
