import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Kotori from "@/components/Kotori";
import { OG_PAGES } from "@/lib/og-manifest";
import { webPageJsonLd, withSeo } from "@/lib/seo";
import { turnstileSiteKey } from "@/lib/turnstile";
import EmaApp from "./EmaApp";
import GuideSteps from "@/components/GuideSteps";
import JsonLd from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return withSeo("/ema", {
    title: "恋の絵馬｜願いごとを書く無料の絵馬壁｜恋ことみくじ",
    description: "恋の絵馬は、恋の願いごとを名前を出さずに書ける無料の絵馬壁です。運営が確認してから飾ります。登録不要、本名や連絡先は書けません。",
  }, OG_PAGES["ema"]);
}

export default function EmaPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <JsonLd
        data={webPageJsonLd({
          path: "/ema",
          name: "恋の絵馬｜願いごとを書く無料の絵馬壁｜恋ことみくじ",
          description: "恋の絵馬は、恋の願いごとを名前を出さずに書ける無料の絵馬壁です。運営が確認してから飾ります。登録不要、本名や連絡先は書けません。",
          breadcrumb: [
            { name: "恋ことみくじ", path: "/" },
            { name: "恋の絵馬", path: "/ema" },
          ],
        })}
      />
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "恋の絵馬" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">恋の絵馬</span>
          願いごとを、そっとかけて
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">恋の願いごとを絵馬に書いて、みんなの絵馬と並べて飾る場所です。書いた絵馬は運営が確認してから公開されます。</p>
      </header>
      <EmaApp siteKey={turnstileSiteKey()} />
      <GuideSteps slug="ema" />
    </div>
  );
}
