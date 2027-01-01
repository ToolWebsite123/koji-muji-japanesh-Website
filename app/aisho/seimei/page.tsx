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

const META = aishoMethodMeta("seimei");

const DESCRIPTION =
  "姓名相性は、ふたりの名前（ニックネーム可）から名前の数字を作り、相性の目安%を読む無料診断です。本名も生年月日も不要で、入力した名前は送信も保存もされません。";

// Main keyword 姓名相性 (Phase D).
export function generateMetadata(): Metadata {
  return withSeo(META.path, {
    title: "姓名相性｜名前で見る無料の相性診断（ニックネーム可）｜恋ことみくじ",
    description: DESCRIPTION,
  });
}

const FAQ = [
  {
    q: "姓名相性は無料ですか？本名が必要ですか？",
    a: "無料で、本名は不要です。ニックネームやあだ名でも楽しめます。入力した名前はこの端末の中だけで使われ、送信も保存もされません。",
  },
  {
    q: "漢字の画数で占う姓名判断と同じですか？",
    a: "同じではありません。このページは漢字の画数ではなく、入力された名前の文字数と響きを使う簡易版です。ひらがな・カタカナ・ニックネームでも同じように楽しめるようにしています。",
  },
  {
    q: "名前の書き方を変えると結果も変わりますか？",
    a: "ひらがなとカタカナ、全角と半角、空白の有無では結果は変わりません。ただし、呼び方そのものが違う名前（あだ名と本名など）では、名前の数字が変わることがあります。",
  },
  {
    q: "目安%が低めだと相性が悪いということですか？",
    a: "いいえ。数字が少し離れた組み合わせは「違うからこそ広がるふたり」という目安です。相性%で相手を決めつけず、会話のきっかけとして楽しんでください。",
  },
];

export default function SeimeiPage() {
  const jsonLd = toolPageJsonLd({
    path: META.path,
    name: "姓名相性",
    description: DESCRIPTION,
    dateModified: CONTENT_UPDATED["aisho-seimei"],
    breadcrumb: [
      { name: "恋ことみくじ", path: "/" },
      { name: "ふたり相性みくじ（相性占い）", path: "/aisho" },
      { name: "姓名相性", path: META.path },
    ],
    faq: FAQ,
  });
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "ふたり相性みくじ（相性占い）", href: "/aisho" },
          { name: "姓名相性" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">姓名相性</span>
          名前の響きで見るふたり
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          姓名相性は、ふたりの名前から「名前の数字」を作り、相性の目安%を読む無料の診断です。本名でなくても大丈夫。いつも呼んでいるニックネームやあだ名でも楽しめます。
        </p>
      </header>

      <AishoMethods method="seimei" />

      <div className="flex flex-col gap-12">
        <Section id="mikata" title="姓名相性の見方">
          <p>{META.howItWorks}</p>
          <p>
            名前の数字は1から9まであります。同じ数字同士は気持ちが重なりやすく、バランスの良い組み合わせはお互いの良さを引き出し合い、少し離れた組み合わせは違いから世界が広がります。どの組み合わせにも良さがあり、悪い組み合わせはありません。
          </p>
          <p>
            相性%は、組み合わせの種類ごとの目安の幅の中で、ふたりの名前から決まります。同じふたりならいつ見ても同じ数字で、入れる順番を入れ替えても変わりません。
          </p>
        </Section>
        <Section id="tanoshimikata" title="姓名相性の楽しみ方">
          <p>
            名前は、相手を呼ぶたびに使ういちばん身近な言葉です。結果を読んだら、お互いの名前の数字の説明が当たっているか話してみてください。あだ名で呼ぶようになったきっかけを思い出すのも、ふたりの距離を近づけてくれます。
          </p>
          <p>
            ほかの見方も無料で使えます：
            {AISHO_METHODS.filter((m) => m.id !== "seimei").map((m, i) => (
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
        <UpdatedDate page="aisho-seimei" />
      </div>
    </div>
  );
}
