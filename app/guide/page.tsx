import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { OG_PAGES } from "@/lib/og-manifest";
import { absoluteUrl, withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { GUIDE_STEPS } from "@/lib/guide-steps";
import { GuideStepImages } from "@/components/GuideSteps";

export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/guide", {
    title: `使い方ガイド｜画像でわかる恋みくじの遊び方｜${SITE_NAME}`,
    description:
      "恋ことみくじの使い方を、矢印つきの画像で紹介します。恋みくじのひき方、相性診断、タロット、絵馬など、各ページの使い方を3ステップで確認できます。",
  }, OG_PAGES["guide"]);
}

const GUIDES = GUIDE_STEPS;

export default function GuidePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "使い方ガイド",
        numberOfItems: GUIDES.length,
        itemListElement: GUIDES.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: g.title,
          url: absoluteUrl(g.href),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "使い方ガイド", item: absoluteUrl("/guide") },
        ],
      },
    ],
  };
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "使い方ガイド" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide">使い方ガイド</h1>
        <p className="max-w-[960px] text-sm leading-7 text-muted">
          恋ことみくじの使い方ガイドは、恋みくじのひき方や相性診断、タロット、絵馬など、各ページの使い方を矢印つきの画像3ステップで紹介するページです。どの占い・診断も無料で、登録なしに使えます。矢印の先をタップ・入力するだけです。
        </p>
      </header>
      <ul className="mx-auto flex w-full max-w-[1080px] flex-col gap-6">
        {GUIDES.map((g) => (
          <li key={g.slug} className="flex flex-col gap-3 rounded-card-lg border border-line bg-surface p-4">
            <h2 className="font-display text-lg font-bold">{g.title}</h2>
            <GuideStepImages slug={g.slug} title={g.title} steps={g.steps} />
            <Link href={g.href} className="text-sm font-bold text-accent underline underline-offset-4">
              {g.title}を開く
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
