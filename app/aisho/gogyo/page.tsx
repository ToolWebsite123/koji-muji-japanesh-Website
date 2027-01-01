import type { Metadata } from "next";
import Link from "next/link";
import AishoMethods from "@/components/AishoMethods";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqList from "@/components/FaqList";
import { Section } from "@/components/HomeContent";
import Kotori from "@/components/Kotori";
import UpdatedDate from "@/components/UpdatedDate";
import { AISHO_METHODS, aishoMethodMeta } from "@/lib/aisho-methods";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { toolPageJsonLd, withSeo } from "@/lib/seo";

export const dynamic = "force-static";

const META = aishoMethodMeta("gogyo");

const DESCRIPTION =
  "五行相性は、ふたりの生年月日から木・火・土・金・水の五行を出し、相生・比和・相剋で相性の目安%を読む無料診断です。登録不要で、生年月日は送信も保存もされません。";

// Main keyword 五行相性 (Phase D).
export function generateMetadata(): Metadata {
  return withSeo(META.path, {
    title: "五行相性｜生年月日で見る木・火・土・金・水の相性%｜恋ことみくじ",
    description: DESCRIPTION,
  });
}

const FAQ = [
  {
    q: "五行相性は無料ですか？",
    a: "はい、無料です。会員登録もログインもなく、ふたりの生年月日を入れるだけで読めます。生年月日はこの端末の中だけで使われ、送信も保存もされません。",
  },
  {
    q: "相剋（そうこく）だと相性が悪いということですか？",
    a: "いいえ。相剋は「考え方の違いから学び合える」組み合わせという目安です。目安%が低めでも、相性が悪いという意味ではありません。違いを面白がれるふたりほど、長く一緒にいられます。",
  },
  {
    q: "四柱推命の五行相性と同じですか？",
    a: "同じではありません。このページは生まれた年の五行だけを使う簡易版で、四柱推命の本格的な鑑定ではありません。会話のきっかけとして楽しんでください。",
  },
  {
    q: "相手の生年月日が分からない場合はどうすればいいですか？",
    a: "分からないときは無理に聞かなくて大丈夫です。名前だけで見られる姓名相性や、ニックネームで見るふたり相性みくじも無料で使えます。",
  },
];

export default function GogyoPage() {
  const jsonLd = toolPageJsonLd({
    path: META.path,
    name: "五行相性",
    description: DESCRIPTION,
    dateModified: CONTENT_UPDATED["aisho-gogyo"],
    breadcrumb: [
      { name: "恋ことみくじ", path: "/" },
      { name: "ふたり相性みくじ（相性占い）", path: "/aisho" },
      { name: "五行相性", path: META.path },
    ],
    faq: FAQ,
  });
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "ふたり相性みくじ（相性占い）", href: "/aisho" },
          { name: "五行相性" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">五行相性</span>
          木・火・土・金・水で見るふたり
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          五行相性は、ふたりの生年月日から木・火・土・金・水の五行を出し、その関係で相性の目安%を読む無料の診断です。片思いの相手でも、付き合っている彼氏や彼女でも、生年月日を入れるだけで読めます。
        </p>
      </header>

      <AishoMethods method="gogyo" />

      <div className="flex flex-col gap-12">
        <Section id="mikata" title="五行相性の見方">
          <p>{META.howItWorks}</p>
          <p>
            五行の関係は3つあります。片方がもう片方を育てる「相生（そうせい）」、同じ五行同士の「比和（ひわ）」、少しぶつかりやすい「相剋（そうこく）」です。木は火を育て、火は土を生み、土は金を育て、金は水を生み、水は木を育てる——この循環が相生の考え方です。
          </p>
          <p>
            相性%は、関係の種類ごとの目安の幅の中で、ふたりの生年月日から決まります。同じふたりならいつ見ても同じ数字で、入れる順番を入れ替えても変わりません。数字そのものより、読みものと小さなヒントを楽しんでください。
          </p>
        </Section>
        <Section id="tanoshimikata" title="五行相性の楽しみ方">
          <p>
            結果を読んだら、「わたしは木の人らしいよ」と相手に話してみてください。自分の五行の説明が当たっているかどうかを話し合うこと自体が、相手を知る会話になります。相性の目安よりも、実際の言葉や行動を見ることが、恋を育てる一番の近道です。
          </p>
          <p>
            ほかの見方も無料で使えます：
            {AISHO_METHODS.filter((m) => m.id !== "gogyo").map((m, i) => (
              <span key={m.id}>
                {i > 0 && "・"}
                <Link href={m.path} prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
                  {m.name}
                </Link>
              </span>
            ))}
            。ニックネームで今日の相性を見たいときは
            <Link href="/aisho" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
              ふたり相性みくじ
            </Link>
            もどうぞ。
          </p>
        </Section>
        <Section id="faq" title="よくある質問">
          <FaqList items={FAQ} />
        </Section>
        <UpdatedDate page="aisho-gogyo" />
      </div>
    </div>
  );
}
