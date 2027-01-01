import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { KETSUEKI_RESULTS } from "@/lib/ketsueki";
import { organizationNode, organizationRef } from "@/lib/seo";
import FaqList from "./FaqList";
import { Section } from "./HomeContent";
import UpdatedDate from "./UpdatedDate";

// /ketsueki body (Phase A): all 10 pair readings are visible in the table
// (same data the tool shows), so the page works without JavaScript too.

const FAQ = [
  {
    q: "血液型相性は無料ですか？",
    a: "はい、無料です。会員登録もログインもなく、ふたりの血液型を選ぶだけで読めます。選んだ血液型は送信も保存もされません。",
  },
  {
    q: "血液型で本当に相性が分かりますか？",
    a: "血液型で性格や相性が決まるという科学的な根拠はありません。このページは、ふたりの会話のきっかけとして楽しむための読みものです。大切なのは、実際の相手とのやりとりです。",
  },
  {
    q: "自分の血液型が分からない場合はどうすればいいですか？",
    a: "分からないときは無理に調べなくて大丈夫です。誕生日の月と日で見る誕生日占いや、ふたりのニックネームで見るふたり相性みくじも無料で使えます。",
  },
  {
    q: "△の組み合わせは相性が悪いということですか？",
    a: "いいえ。△は「ちがいから学び合える」目安です。考え方のちがいを面白がれたり、気持ちを言葉にしたりすることで、関係は育ちます。結果で相手を決めつけないでください。",
  },
];

export default function KetsuekiContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "血液型相性",
        url: "https://koimikujido-omikujido.com/ketsueki",
        inLanguage: "ja",
        dateModified: CONTENT_UPDATED.ketsueki,
        author: organizationRef(),
        publisher: organizationRef(),
      },
      organizationNode(),
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };
  return (
    <div className="flex flex-col gap-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Section id="ichiran" title="血液型相性の一覧（全10ペア）">
        <p>
          A型・B型・O型・AB型の組み合わせは、順番を区別しないと全部で10ペアです。目安の記号は、◎が「空気が合いやすい」、○が「相性の良い」、△が「違いから学び合える」です。どの組み合わせにも良さがあり、悪い組み合わせはありません。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">組み合わせ</th>
              <th scope="col">目安</th>
              <th scope="col">ふたりの空気</th>
            </tr>
          </thead>
          <tbody>
            {KETSUEKI_RESULTS.map((r) => (
              <tr key={r.pair}>
                <th scope="row">{r.pair.replace("-", "型 × ")}型</th>
                <td data-label="目安">{r.mark}</td>
                <td data-label="ふたりの空気">
                  <strong>{r.title}。</strong>
                  {r.text}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section id="tanoshimikata" title="血液型相性の楽しみ方">
        <p>
          血液型の話は、相手を知る会話の入口として人気があります。結果を読んだら、「当たってる？」と聞いてみたり、自分の意外な一面を話したりしてみてください。相性の目安よりも、相手の実際の言葉や行動を見ることが、恋を育てる一番の近道です。
        </p>
        <p>
          誕生日で見たいときは
          <Link href="/tanjoubi" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            誕生日占い
          </Link>
          、ふたりの名前で見たいときは
          <Link href="/aisho" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            ふたり相性みくじ
          </Link>
          も無料で使えます。
        </p>
      </Section>
      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="ketsueki" />
    </div>
  );
}
