import type { Metadata } from "next";
import Link from "next/link";
import AishoMethods from "@/components/AishoMethods";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqList from "@/components/FaqList";
import { Section } from "@/components/HomeContent";
import Kotori from "@/components/Kotori";
import UpdatedDate from "@/components/UpdatedDate";
import { AISHO_METHODS, SUUHI_TEXT, aishoMethodMeta } from "@/lib/aisho-methods";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { toolPageJsonLd, withSeo } from "@/lib/seo";

export const dynamic = "force-static";

const META = aishoMethodMeta("suuhi");

const DESCRIPTION =
  "数秘術相性は、ふたりの生年月日の数字を足して出した数（ライフパスナンバーの簡易版）同士で、相性の目安%を読む無料診断です。登録不要で、生年月日は送信も保存もされません。";

// Main keyword 数秘術相性 (Phase D).
export function generateMetadata(): Metadata {
  return withSeo(META.path, {
    title: "数秘術相性｜生年月日の数字で見る無料の相性診断｜恋ことみくじ",
    description: DESCRIPTION,
  });
}

const FAQ = [
  {
    q: "数秘術相性は無料ですか？",
    a: "はい、無料です。会員登録もログインもなく、ふたりの生年月日を入れるだけで読めます。生年月日はこの端末の中だけで使われ、送信も保存もされません。",
  },
  {
    q: "数字はどうやって計算しますか？",
    a: "生年月日の数字をすべて足して、一桁になるまで足し続けます。たとえば2000年1月1日なら 2+0+0+0+0+1+0+1=4 で、4の人です。合計が11や22になったときは、マスターナンバーとしてそのまま残します。",
  },
  {
    q: "目安%が低めだと相性が悪いということですか？",
    a: "いいえ。数字が少し離れた組み合わせは「違うからこそ広がるふたり」という目安です。相性%で相手を決めつけず、会話のきっかけとして楽しんでください。",
  },
  {
    q: "相手の生年月日が分からない場合はどうすればいいですか？",
    a: "分からないときは無理に聞かなくて大丈夫です。名前だけで見られる姓名相性や、ニックネームで見るふたり相性みくじも無料で使えます。",
  },
];

export default function SuuhiPage() {
  const jsonLd = toolPageJsonLd({
    path: META.path,
    name: "数秘術相性",
    description: DESCRIPTION,
    dateModified: CONTENT_UPDATED["aisho-suuhi"],
    breadcrumb: [
      { name: "恋ことみくじ", path: "/" },
      { name: "ふたり相性みくじ（相性占い）", path: "/aisho" },
      { name: "数秘術相性", path: META.path },
    ],
    faq: FAQ,
  });
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: "ふたり相性みくじ（相性占い）", href: "/aisho" },
          { name: "数秘術相性" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-3 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">数秘術相性</span>
          生年月日の数字で見るふたり
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          数秘術相性は、ふたりの生年月日の数字を足して出した数同士の組み合わせで、相性の目安%を読む無料の診断です。自分の数字を知るだけでも楽しめます。
        </p>
      </header>

      <AishoMethods method="suuhi" />

      <div className="flex flex-col gap-12">
        <Section id="mikata" title="数秘術相性の見方">
          <p>{META.howItWorks}</p>
          <table className="content-table">
            <thead>
              <tr>
                <th scope="col">数字</th>
                <th scope="col">数字の空気</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(SUUHI_TEXT).map(([number, text]) => (
                <tr key={number}>
                  <th scope="row">{number}の人</th>
                  <td data-label="数字の空気">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            同じ数字同士は気持ちが重なりやすく、バランスの良い組み合わせはお互いの良さを引き出し合い、少し離れた組み合わせは違いから世界が広がります。相性%は、組み合わせの種類ごとの目安の幅の中で決まり、同じふたりならいつ見ても同じ数字です。
          </p>
        </Section>
        <Section id="tanoshimikata" title="数秘術相性の楽しみ方">
          <p>
            自分の数字の説明が当たっているかどうかは、相手と話すきっかけにぴったりです。「わたしは6の人らしい」と伝えて、相手の数字と並べて読んでみてください。相性の目安よりも、実際の言葉や行動を見ることが、恋を育てる一番の近道です。
          </p>
          <p>
            ほかの見方も無料で使えます：
            {AISHO_METHODS.filter((m) => m.id !== "suuhi").map((m, i) => (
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
        <UpdatedDate page="aisho-suuhi" />
      </div>
    </div>
  );
}
