import type { Metadata } from "next";
import Link from "next/link";
import AishoMethods from "@/components/AishoMethods";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqList from "@/components/FaqList";
import { Section } from "@/components/HomeContent";
import Kotori from "@/components/Kotori";
import UpdatedDate from "@/components/UpdatedDate";
import { AISHO_METHODS, KYUSEI_STARS, aishoMethodMeta } from "@/lib/aisho-methods";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { toolPageJsonLd, withSeo } from "@/lib/seo";

export const dynamic = "force-static";

const META = aishoMethodMeta("kyusei");

const DESCRIPTION =
  "九星気学相性は、ふたりの生年月日から本命星（一白水星〜九紫火星）を出し、星の五行の関係で相性の目安%を読む無料診断です。登録不要で、生年月日は送信も保存もされません。";

// Main keyword 九星気学相性 (Phase D).
export function generateMetadata(): Metadata {
  return withSeo(META.path, {
    title: "九星気学相性｜本命星で見る無料の相性診断｜恋ことみくじ",
    description: DESCRIPTION,
  });
}

const FAQ = [
  {
    q: "九星気学相性は無料ですか？",
    a: "はい、無料です。会員登録もログインもなく、ふたりの生年月日を入れるだけで本命星と相性の目安%が読めます。生年月日は送信も保存もされません。",
  },
  {
    q: "本命星はどうやって決まりますか？",
    a: "生まれた年から決まります。このページでは、立春（2月4日ごろ）より前に生まれた人は前年の星として扱います。月命星や日命星まで見る本格的な九星気学の鑑定ではなく、本命星だけの簡易版です。",
  },
  {
    q: "相剋の組み合わせだと相性が悪いということですか？",
    a: "いいえ。星の五行が相剋の組み合わせは「違いから学び合える」目安です。目安%が低めでも、相性が悪いという意味ではありません。",
  },
  {
    q: "相手の生年月日が分からない場合はどうすればいいですか？",
    a: "分からないときは無理に聞かなくて大丈夫です。名前だけで見られる姓名相性や、ニックネームで見るふたり相性みくじも無料で使えます。",
  },
];

export default function KyuseiPage() {
  const jsonLd = toolPageJsonLd({
    path: META.path,
    name: "九星気学相性",
    description: DESCRIPTION,
    dateModified: CONTENT_UPDATED["aisho-kyusei"],
    breadcrumb: [
      { name: "恋ことみくじ", path: "/" },
      { name: "ふたり相性みくじ（相性占い）", path: "/aisho" },
      { name: "九星気学相性", path: META.path },
    ],
    faq: FAQ,
  });
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "ふたり相性みくじ（相性占い）", href: "/aisho" },
          { name: "九星気学相性" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">九星気学相性</span>
          本命星で見るふたり
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          九星気学相性は、ふたりの生年月日から本命星（一白水星から九紫火星まで）を出し、星の五行の関係で相性の目安%を読む無料の診断です。
        </p>
      </header>

      <AishoMethods method="kyusei" />

      <div className="flex flex-col gap-12">
        <Section id="mikata" title="九星気学相性の見方">
          <p>{META.howItWorks}</p>
          <p>
            九つの星にはそれぞれ五行があります。一白は水、二黒・五黄・八白は土、三碧・四緑は木、六白・七赤は金、九紫は火です。ふたりの星の五行が、育て合う「相生」か、同じ「比和」か、少しぶつかりやすい「相剋」かで読みます。
          </p>
          <table className="content-table">
            <thead>
              <tr>
                <th scope="col">本命星</th>
                <th scope="col">五行</th>
                <th scope="col">星の空気</th>
              </tr>
            </thead>
            <tbody>
              {KYUSEI_STARS.map((star) => (
                <tr key={star.number}>
                  <th scope="row">{star.name}</th>
                  <td data-label="五行">
                    {{ wood: "木", fire: "火", earth: "土", metal: "金", water: "水" }[star.element]}
                  </td>
                  <td data-label="星の空気">{star.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            相性%は、五行の関係ごとの目安の幅の中で、ふたりの生年月日から決まります。同じふたりならいつ見ても同じ数字で、入れる順番を入れ替えても変わりません。
          </p>
        </Section>
        <Section id="tanoshimikata" title="九星気学相性の楽しみ方">
          <p>
            自分の本命星を知ること自体が、ちょっとした自己紹介のネタになります。結果を読んだら、星の説明が当たっているか相手と話してみてください。相性の目安よりも、実際の言葉や行動を見ることが、恋を育てる一番の近道です。
          </p>
          <p>
            ほかの見方も無料で使えます：
            {AISHO_METHODS.filter((m) => m.id !== "kyusei").map((m, i) => (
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
        <UpdatedDate page="aisho-kyusei" />
      </div>
    </div>
  );
}
