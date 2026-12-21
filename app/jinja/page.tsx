import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import JinjaContent, { JINJA_DESCRIPTION, JINJA_TITLE } from "@/components/JinjaContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

// Prerendered once at build time and edge-cached; guide content only,
// no input and nothing sent to the server.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/jinja", {
    title: JINJA_TITLE,
    description: JINJA_DESCRIPTION,
  }, OG_PAGES["jinja"]);
}

export default function JinjaPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "縁結び神社" }]} />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">縁結び神社</span>
          恋愛おみくじが引ける神社ガイド
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          縁結び神社で恋愛おみくじが引ける神社を、公式サイトで確かめた情報だけ紹介します。神社ごとの特徴と最寄り駅、参拝の作法をまとめました。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            恋愛おみくじは、東京大神宮、川越氷川神社のあい鯛みくじ、貴船神社の水占みくじ、恋木神社、露天神社などで引けます。金額や時間は神社ごとに違うので、行く前に公式サイトで確かめてください。おみくじは楽しみながら読むやさしい目安です。
          </p>
        </div>
      </header>
      <JinjaContent />
    </div>
  );
}
