import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { BLOOD_TYPES, KETSUEKI_RESULTS, ketsuekiResult } from "@/lib/ketsueki";
import { organizationNode, organizationRef } from "@/lib/seo";
import FaqList from "./FaqList";
import { Bullets, Section } from "./HomeContent";
import UpdatedDate from "./UpdatedDate";

// /ketsueki body (Phase A, expanded 2027-01-02): all 10 pair readings are
// visible in the table (same lib/ketsueki.ts data the tool shows), so the
// page works without JavaScript too. The per-type summary and mark counts
// render from that same data — no new personality claims are added, and
// the FAQ JSON-LD is built from the same FAQ array the page shows.

const STEPS = [
  "「あなたの血液型」で、A型・B型・O型・AB型の中から自分の血液型を選びます。",
  "「相手の血液型」で、気になる人の血液型を選びます。選ぶ順番はどちらが先でも大丈夫です。",
  "ふたりの組み合わせの読みものと、小さなヒントがその場に表示されます。",
  "結果を読んだら、「当たってる？」と相手に聞いて、会話のきっかけにしてみてください。",
] as const;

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
  {
    q: "あなたと相手の順番を逆に選ぶと、結果は変わりますか？",
    a: "変わりません。組み合わせは順番を区別しない全10ペアで用意しているので、A型とO型でも、O型とA型でも同じ読みものが表示されます。",
  },
  {
    q: "同じ血液型同士でも診断できますか？",
    a: "できます。A型×A型、B型×B型、O型×O型、AB型×AB型の読みものも用意しています。似ているからこその安心感と、気をつけたい点を読めます。",
  },
  {
    q: "Rh式（プラス・マイナス）は関係ありますか？",
    a: "この診断ではRh式は聞きません。A型・B型・O型・AB型の4つだけで読みます。プラスでもマイナスでも、同じ組み合わせの読みものが表示されます。",
  },
  {
    q: "結果は毎回同じですか？",
    a: "はい、同じ組み合わせなら毎回同じ読みものです。日によって変わる恋みくじとちがい、血液型相性は会話のきっかけとして読むものなので、相手の実際の言葉や行動と見比べて楽しんでください。",
  },
];

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function KetsuekiContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "血液型相性",
        url: "https://www.koimikujido-omikujido.com/ketsueki",
        inLanguage: "ja",
        dateModified: CONTENT_UPDATED.ketsueki,
        author: organizationRef(),
        publisher: organizationRef(),
      },
      organizationNode(),
      {
        "@type": "HowTo",
        name: "血液型相性のやり方",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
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
      <Section id="yarikata" title="血液型相性のやり方：ふたりの血液型を選ぶだけ">
        <p>
          やり方は、あなたと相手の血液型をひとつずつ選ぶだけです。名前や生年月日は聞かず、選んだ血液型は送信も保存もされません。
        </p>
        <ol className="grid gap-3">
          {STEPS.map((text, i) => (
            <li key={text} className="flex items-start gap-4 rounded-card border border-line bg-surface p-4 leading-7">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-display font-extrabold text-primary-text"
              >
                {i + 1}
              </span>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <p>
          組み合わせは順番を区別しない全10ペアです。A型とO型でも、O型とA型でも同じ読みものが表示されるので、どちらを先に選んでも大丈夫です。
        </p>
      </Section>
      <Section id="ichiran" title="血液型相性の一覧（全10ペア）">
        <p>
          A型・B型・O型・AB型の組み合わせは、順番を区別しないと全部で10ペアです。目安の記号は、◎が「空気が合いやすい」、○が「相性の良い」、△が「違いから学び合える」です。◎は2ペア、○は6ペア、△は2ペアで、どの組み合わせにも良さがあり、悪い組み合わせはありません。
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
      <Section id="katagoto" title="血液型ごとの相性のまとめ">
        <p>
          自分の血液型の行を見ると、相手の血液型ごとに目安と読みものの題名がわかります。くわしい読みものは、上の診断か一覧で読めます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">あなたの血液型</th>
              {BLOOD_TYPES.map((t) => (
                <th key={t} scope="col">
                  相手が{t}型
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BLOOD_TYPES.map((mine) => (
              <tr key={mine}>
                <th scope="row">{mine}型</th>
                {BLOOD_TYPES.map((theirs) => {
                  const r = ketsuekiResult(mine, theirs);
                  return (
                    <td key={theirs} data-label={`相手が${theirs}型`}>
                      {r.mark} {r.title}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          表は左右対称です。あなたがA型で相手がO型のときと、あなたがO型で相手がA型のときは、同じ読みものになります。
        </p>
      </Section>
      <Section id="tanoshimikata" title="血液型相性の楽しみ方">
        <p>
          血液型の話は、相手を知る会話の入口として人気があります。結果を読んだら、「当たってる？」と聞いてみたり、自分の意外な一面を話したりしてみてください。相性の目安よりも、相手の実際の言葉や行動を見ることが、恋を育てる一番の近道です。
        </p>
        <Bullets
          items={[
            "結果の「小さなヒント」を、その日の会話や連絡でひとつだけ試してみる。",
            "△の組み合わせでは、ちがいを直そうとせず「そういう考え方もあるんだ」と面白がる。",
            "同じ血液型同士では、似ているからこそ言葉にしなかった希望を伝えてみる。",
          ]}
        />
        <p>
          誕生日で見たいときは
          <Link href="/tanjoubi" prefetch={false} className={linkCls}>
            誕生日占い
          </Link>
          、ふたりの名前で見たいときは
          <Link href="/aisho" prefetch={false} className={linkCls}>
            ふたり相性みくじ
          </Link>
          、恋愛タイプで見たいときは
          <Link href="/love-type/aisho" prefetch={false} className={linkCls}>
            恋愛タイプ相性
          </Link>
          も無料で使えます。
        </p>
      </Section>
      <Section id="surechigai" title="すれ違ったときの小さなヒント">
        <p>
          どの組み合わせでも、考え方やペースのちがいで小さくすれ違うことはあります。血液型のせいにせず、場面ごとに言葉を添えることが助けになります。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">場面</th>
              <th scope="col">小さなヒント</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["約束の決め方がちがう", "決めることと自由にすることに分けると、どちらも無理がありません"],
              ["連絡のペースがちがう", "速さで気持ちを測らず、連絡できる時間帯を先に伝え合う"],
              ["意見がぶつかった", "勝ち負けではなく、相手の理由を先に聞いてから自分の希望を伝える"],
              ["気持ちが読めない", "分かったつもりで済ませず、「今どう思ってる？」と短く聞いてみる"],
              ["気を使いすぎてしまう", "小さな希望は飲み込まず、「実はこうしたい」とひとつ伝えてみる"],
            ].map(([scene, tip]) => (
              <tr key={scene}>
                <th scope="row">{scene}</th>
                <td data-label="小さなヒント">{tip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="ketsueki" />
    </div>
  );
}
