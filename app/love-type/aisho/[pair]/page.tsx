import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqList from "@/components/FaqList";
import { Section } from "@/components/HomeContent";
import UpdatedDate from "@/components/UpdatedDate";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { loveTypeById } from "@/lib/love-type";
import { LOVE_TYPE_PAIRS, pairBySlug, pairHref, pairSlug, type LoveTypePair } from "@/lib/love-type-pairs";
import { SITE_NAME } from "@/lib/site";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";

type Props = { params: Promise<{ pair: string }> };

// All 36 unordered pair pages are prerendered at build time and
// edge-cached; a slug outside the list is a plain 404, never a
// per-request render. Titles use the type names + 恋愛タイプ相性 and
// never target 相性占い, which is /aisho's keyword.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LOVE_TYPE_PAIRS.map((pair) => ({ pair: pairSlug(pair) }));
}

function pairTitle(pair: LoveTypePair): string {
  return `${loveTypeById(pair.a)?.name}×${loveTypeById(pair.b)?.name}｜恋愛タイプ相性｜${SITE_NAME}`;
}

function pairDescription(pair: LoveTypePair): string {
  return `${loveTypeById(pair.a)?.name}と${loveTypeById(pair.b)?.name}の恋愛タイプ相性は、${pair.catch}。ふたりの良さ、すれ違いやすい点、会話のコツ、デートのヒントを無料で読めます。登録不要です。`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pair = pairBySlug((await params).pair);
  if (!pair) return { title: `ページが見つかりません｜${SITE_NAME}`, robots: { index: false, follow: false } };
  return withSeo(pairHref(pair), {
    title: pairTitle(pair),
    description: pairDescription(pair),
  }, OG_PAGES[`love-type-pair-${pairSlug(pair)}`]);
}

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default async function LoveTypePairPage({ params }: Props) {
  const pair = pairBySlug((await params).pair);
  if (!pair) notFound();
  const typeA = loveTypeById(pair.a)!;
  const typeB = loveTypeById(pair.b)!;
  const pairName = `${typeA.name}×${typeB.name}`;
  const url = `https://www.koimikujido-omikujido.com${pairHref(pair)}`;
  const related = LOVE_TYPE_PAIRS.filter(
    (p) => p !== pair && (p.a === pair.a || p.b === pair.a || p.a === pair.b || p.b === pair.b),
  ).slice(0, 4);

  const faq = [
    { q: `${pairName}がうまくいくコツは何ですか？`, a: pair.faqTip },
    { q: `${pairName}がすれ違いやすいのはどんなときですか？`, a: pair.faqFriction },
    {
      q: "自分のタイプが分からないときはどうすればいいですか？",
      a: "恋愛タイプ診断で12問に答えると、8つのタイプから自分の恋のかたちが分かります。無料で、答えはどこにも送られません。",
    },
    {
      q: "ふたり相性みくじとの違いは何ですか？",
      a: "このページはタイプの組み合わせから関係の傾向を読むページです。ふたり相性みくじは、ふたりのニックネームで今日の相性を引く占いです。",
    },
    {
      q: "相性が悪いペアはありますか？",
      a: "悪いと決めつけるペアはありません。どの組み合わせにも良さとすれ違いやすい点があり、違いを知ることが仲良くなるヒントになります。",
    },
    {
      q: "このページは無料で読めますか？",
      a: "無料です。登録も支払いもなく、全36ペアすべて読めます。",
    },
  ] as const;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "恋愛タイプ診断", item: "https://www.koimikujido-omikujido.com/love-type" },
          { "@type": "ListItem", position: 3, name: "恋愛タイプ相性", item: "https://www.koimikujido-omikujido.com/love-type/aisho" },
          { "@type": "ListItem", position: 4, name: pairName, item: url },
        ],
      },
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["love-type-aisho"],
        "@id": `${url}#app`,
        name: `${pairName} 恋愛タイプ相性`,
        url,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description: pairDescription(pair),
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "恋愛タイプ診断", href: "/love-type" },
          { name: "恋愛タイプ相性", href: "/love-type/aisho" },
          { name: pairName },
        ]}
      />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">恋愛タイプ相性</span>
          {pairName}
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          {typeA.name}と{typeB.name}の恋愛タイプ相性を、ふたりの良さ、すれ違いやすい点、会話のコツ、デートのヒントで紹介します。無料で、登録はいりません。
        </p>
        <div className="w-full max-w-[960px] rounded-card border border-line bg-surface p-5 text-left leading-8">
          <p className="font-display font-extrabold text-primary-text">短い答え</p>
          <p>
            {pair.catch}。{pair.faqTip}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-12 pb-10 pt-4">
        <Section id="pair-overview" title={`${pairName}の相性`}>
          <p>{pair.overview}</p>
        </Section>

        <Section id="two-types" title="ふたりのタイプ">
          <p>
            {typeA.name}は「{typeA.catch}」、{typeB.name}は「{typeB.catch}」です。
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {[typeA, typeB].map((type, i) => (
              <article key={`${type.id}-${i}`} className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5">
                <h3 className="font-bold text-primary-text">{type.name}</h3>
                <p className="text-sm leading-7">{type.about}</p>
                <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                  {type.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Section>

        <Section id="good-points" title="このペアの良さ">
          <p>{pair.good}</p>
        </Section>

        <Section id="friction-points" title="すれ違いやすい点">
          <p>{pair.friction}</p>
        </Section>

        <Section id="communication-tips" title="会話と連絡のコツ">
          <p>{pair.talk}</p>
        </Section>

        <Section id="date-ideas" title="デートのヒント">
          <p>{pair.date}</p>
        </Section>

        <Section id="care-and-distance" title="疲れたときと距離感">
          <p>{pair.care}</p>
          <p>
            自分のタイプを確かめたいときは
            <Link href="/love-type" prefetch={false} className={linkCls}>恋愛タイプ診断</Link>
            、今日のふたりの相性を楽しみたいときは
            <Link href="/aisho" prefetch={false} className={linkCls}>ふたり相性みくじ</Link>
            も使えます。このページは関係の未来を決めるものではなく、楽しみながら読むやさしい目安です。
          </p>
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-primary-text">ほかのペアも見る</h3>
            <ul className="flex flex-wrap gap-2">
              {related.map((p) => (
                <li key={pairHref(p)}>
                  <Link
                    href={pairHref(p)}
                    prefetch={false}
                    className="inline-flex min-h-6 items-center rounded-full border border-line bg-surface px-3 py-1 text-sm no-underline"
                  >
                    {loveTypeById(p.a)?.name}×{loveTypeById(p.b)?.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/love-type/aisho"
                  prefetch={false}
                  className="inline-flex min-h-6 items-center rounded-full border border-line bg-surface px-3 py-1 text-sm no-underline"
                >
                  全36ペア一覧
                </Link>
              </li>
            </ul>
          </div>
        </Section>

        <Section id="faq" title="よくある質問">
          <FaqList items={faq} />
        </Section>
        <UpdatedDate page="love-type-aisho" />
      </div>
    </div>
  );
}
