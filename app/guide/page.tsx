import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { absoluteUrl, withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/guide", {
    title: `使い方ガイド｜動画でわかる恋みくじの遊び方｜${SITE_NAME}`,
    description:
      "恋ことみくじの使い方を短い動画で紹介します。恋みくじのひき方、相性診断、タロット、絵馬など、各ページの使い方を3ステップで確認できます。",
  });
}

const GUIDES = [
  { slug: "home-draw", title: "恋みくじのひき方", href: "/draw", steps: ["ホームで「恋みくじをひく」をタップ", "ニックネームと恋の状況を選ぶ", "札を選んで、今日の言葉を受け取る"] },
  { slug: "aisho", title: "相性みくじの使い方", href: "/aisho", steps: ["ふたりのニックネームを入れる", "恋の状況を選ぶ", "相性％とアドバイスを読む"] },
  { slug: "signs", title: "脈ありサイン診断", href: "/signs", steps: ["診断をはじめる", "質問に答えていく", "結果と次の一歩を確認する"] },
  { slug: "love-type", title: "恋愛タイプ診断", href: "/love-type", steps: ["診断をはじめる", "質問に答えていく", "自分の恋愛タイプを知る"] },
  { slug: "calendar", title: "大安カレンダー", href: "/calendar", steps: ["今月のカレンダーを見る", "大安の日を確認する", "大切な日の参考にする"] },
  { slug: "tarot", title: "恋愛タロット", href: "/tarot", steps: ["1枚引きか3枚引きを選ぶ", "カードを選ぶ", "カードの意味を読む"] },
  { slug: "tanjoubi-seiza", title: "誕生日・星座占い", href: "/tanjoubi", steps: ["誕生日から占う", "今日の星座ランキングを見る", "自分の星座をタップして詳しく見る"] },
  { slug: "column", title: "恋のコラム", href: "/column", steps: ["気になる記事を選ぶ", "記事を読む", "関連記事もチェックする"] },
  { slug: "ema", title: "恋の絵馬", href: "/ema", steps: ["願いごとを書く", "デザインを選んで投稿する", "確認のあと絵馬に飾られます"] },
  { slug: "collection-history", title: "図鑑と履歴", href: "/collection", steps: ["集めた言葉を図鑑で見る", "履歴で過去の結果を振り返る", "毎日ひいてコレクションを増やす"] },
  { slug: "tools", title: "すべてのツール", href: "/tools", steps: ["ツール一覧を開く", "使いたい占い・診断を選ぶ", "気分に合わせて楽しむ"] },
] as const;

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
          各ページの使い方を、短い動画と3ステップで紹介します。動画はタップすると再生されます。
        </p>
      </header>
      <ul className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug} className="flex flex-col gap-3 rounded-card-lg border border-line bg-surface p-4">
            <h2 className="font-display text-lg font-bold">{g.title}</h2>
            <video
              className="mx-auto aspect-[9/16] w-full max-w-[320px] rounded-card bg-black"
              controls
              playsInline
              preload="none"
              poster={`/videos/posters/${g.slug}.jpg`}
              aria-label={`${g.title}の使い方動画`}
            >
              <source src={`/videos/${g.slug}.mp4`} type="video/mp4" />
              <track kind="captions" srcLang="ja" label="日本語" src={`/videos/captions/${g.slug}.vtt`} />
            </video>
            <ol className="flex flex-col gap-1 text-sm leading-6 text-muted">
              {g.steps.map((s, i) => (
                <li key={s}>{i + 1}. {s}</li>
              ))}
            </ol>
            <Link href={g.href} className="text-sm font-bold text-accent underline underline-offset-4">
              {g.title}を開く
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
