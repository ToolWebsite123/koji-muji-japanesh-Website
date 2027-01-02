import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { LOVE_QUESTIONS, LOVE_TYPE_LIST, loveTypeById } from "@/lib/love-type";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";
import ContentImage from "./ContentImage";

// /love-type page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: the question table and
// the 8-type table render from lib/love-type.ts, answers are never sent
// anywhere, only the result type id stays in localStorage, redo is free.

const STEPS = [
  "気になる相手や、これまでの恋の場面を思い浮かべます。",
  "12の質問に、直感で近いと思うほうを選びます。",
  "8つのタイプから、あなたの恋愛タイプと小さな一歩が表示されます。",
] as const;

const AXIS_ROWS = [
  ["行動", "自分から動く／様子を見てから動く"],
  ["伝え方", "言葉で伝える／行動で伝える"],
  ["距離感", "いつも一緒にいたい／自分の時間も大切"],
] as const;

const FAQ = [
  {
    q: "恋愛タイプ診断は本当に当たりますか？",
    a: "未来や相手の気持ちを当てるものではありません。12問の答えから恋の傾向を見る目安として使ってください。",
  },
  {
    q: "前と違う結果になりました。どちらが本当ですか？",
    a: "どちらも、そのときの答えから出た結果です。2つのタイプに共通する部分が、あなたの変わりにくい傾向です。",
  },
  {
    q: "好きな人がいなくても診断できますか？",
    a: "できます。過去の恋や、気になる人がいたらという場面を思い浮かべて答えてください。",
  },
  {
    q: "回答はほかの人に見られますか？",
    a: "見られません。答えは送信されず、端末に残るのは結果のタイプだけです。",
  },
  {
    q: "無料ですか？登録は必要ですか？",
    a: "無料で、登録もログインも必要ありません。何度でも受け直せます。",
  },
  {
    q: "好きな人とタイプが違ったら相性が悪いですか？",
    a: "相性が悪いという意味ではありません。タイプは自分の恋の進め方を表すもので、関係がうまくいくかどうかは決めません。",
  },
  {
    q: "迷ったときはどちらを選べばいいですか？",
    a: "最近の実際の様子に近いほうを選んでください。理想の自分で答えると、結果が今の自分から離れてしまいます。",
  },
  {
    q: "中学生でも受けられますか？",
    a: "受けられます。質問は学校生活に近い場面でできていて、大人の恋愛の場面はありません。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function LoveTypeContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["love-type"],
        "@id": "https://www.koimikujido-omikujido.com/love-type#app",
        name: "恋愛タイプ診断",
        url: "https://www.koimikujido-omikujido.com/love-type",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description:
          "恋愛タイプ診断は12問に答えるだけの無料の恋愛診断テストです。行動・言葉・距離の3つの軸から8つの恋愛タイプを判定し、恋の傾向と小さな一歩がわかります。登録不要で答えは送信されません。",
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "恋愛タイプ診断", item: "https://www.koimikujido-omikujido.com/love-type" },
        ],
      },
      {
        "@type": "HowTo",
        name: "恋愛タイプ診断のやり方",
        totalTime: "PT1M",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "恋愛タイプ診断の8つの恋愛タイプ",
        itemListElement: LOVE_TYPE_LIST.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.name,
        })),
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
    <div className="flex flex-col gap-12 pb-10 pt-4">
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="yarikata" title="恋愛タイプ診断のやり方">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p>やり方は、12の質問で近いと思うほうを選ぶだけです。無料で、登録や支払いはありません。</p>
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
          </div>
          <ContentImage src="/images/content/love-type.webp" alt="桜の下で寄り添う、ピンクと白と紫の三羽のことりのイラスト" caption="恋のタイプは、人それぞれ" />
        </div>
        <p>
          質問は12問で、1分ほどで終わります。迷ったときは、理想の自分ではなく、最近の実際の様子に近いほうを選んでください。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">質問</th>
              <th scope="col">選択肢</th>
            </tr>
          </thead>
          <tbody>
            {LOVE_QUESTIONS.map((q) => (
              <tr key={q.id}>
                <th scope="row" className="whitespace-normal">
                  {q.id}. {q.text}
                </th>
                <td data-label="選択肢">
                  {q.a}／{q.b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>答えはこの画面の中だけで使われます。端末に残るのは結果のタイプだけで、もう一度診断すると消えます。</p>
      </Section>

      <Section id="kekka" title="結果の8つの恋愛タイプ">
        <p>
          結果は、ことりの名前がついた8つの恋愛タイプのどれか1つです。どのタイプにも優劣はなく、恋の進め方の違いを表しています。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">タイプ</th>
              <th scope="col">特徴</th>
              <th scope="col">相性のいいタイプ</th>
            </tr>
          </thead>
          <tbody>
            {LOVE_TYPE_LIST.map((t) => (
              <tr key={t.id}>
                <th scope="row">{t.name}</th>
                <td data-label="特徴">{t.catch}</td>
                <td data-label="相性のいいタイプ">{loveTypeById(t.match)?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          相性のいいタイプは、話し方や距離感が合いやすい目安です。タイプが違う相手と仲よくなれない、という意味ではありません。
        </p>
        <p>結果の画面では、シェア用の画像も作れます。画像に入るのはタイプの名前と説明だけで、あなたの答えは入りません。</p>
        <p>
          タイプ同士の相性は、
          <Link prefetch={false} href="/love-type/aisho" className={linkCls}>
            恋愛タイプ相性（全36ペア）
          </Link>
          で読めます。同じタイプ同士も含め、ペアごとの良さとすれ違いやすい点をまとめています。
        </p>
      </Section>

      <Section id="jiku" title="3つの軸でタイプが決まる仕組み">
        <p>タイプは、行動、伝え方、距離感の3つの軸の組み合わせで決まります。各軸に4問ずつあり、多く選んだほうに寄ります。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">軸</th>
              <th scope="col">どちらかに寄るか</th>
            </tr>
          </thead>
          <tbody>
            {AXIS_ROWS.map(([axis, sides]) => (
              <tr key={axis}>
                <th scope="row">{axis}</th>
                <td data-label="どちらかに寄るか">{sides}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          軸が2対2で同点のときは、その軸の最初の質問で選んだほうになります。境界に近い人は、答えが少し変わるだけで隣のタイプになることがあります。
        </p>
      </Section>

      <Section id="toha" title="恋愛タイプ診断とは？">
        <p>
          恋愛タイプ診断とは、質問への答えから、恋の進め方の傾向をいくつかのタイプに分けて見る診断です。恋愛傾向診断とも呼ばれ、自分の恋のくせに気づくきっかけになります。
        </p>
        <p>
          恋ことみくじの診断は、12問と8タイプをこのサイトのために用意したオリジナルです。ほかの診断のタイプ名や仕組みは使っていません。
        </p>
      </Section>

      <Section id="ataru" title="恋愛タイプ診断は当たる？">
        <p>
          恋愛タイプ診断は、未来や相手の気持ちを当てるものではありません。恋愛診断心理テストとして楽しみながら、自分の傾向を見直す目安として使ってください。
        </p>
        <p>
          「当たっている」と感じるのは、説明の中に自分の様子と重なる部分を見つけたときです。当てはまる部分だけを拾い、違うと感じる部分は無理に受け入れなくて大丈夫です。
        </p>
        <p>診断はエンターテインメントです。あなたの恋のかたちは、ひとつに決まるものではありません。</p>
      </Section>

      <Section id="kawaru" title="結果が変わるのはなぜ？">
        <p>
          結果が変わるのは、その日の気分や思い浮かべた相手で答えが少し変わるからです。恋愛タイプ診断を何度受けても無料で、回数の制限はありません。
        </p>
        <p>
          前と違うタイプが出たら、2つのタイプに共通する部分を見てみてください。そこに、変わりにくいあなたの恋の傾向が残っています。
        </p>
      </Section>

      <Section id="kataomoi" title="片思い中・告白が怖いときの使い方">
        <p>
          片思い中でも、気になる相手を思い浮かべて受けられます。好きな人がいないときは、過去の恋や、こんな人がいたらという場面で答えてください。
        </p>
        <p>
          結果は、告白していいかどうかを決めるものではありません。タイプに書かれた小さな一歩を試して、相手の様子を実際に見ることが大切です。
        </p>
        <p>
          相手の気持ちが気になるときは、
          <Link prefetch={false} href="/signs" className={linkCls}>
            脈ありサインチェック
          </Link>
          で、相手の行動のサインも整理できます。
        </p>
      </Section>

      <Section id="line" title="LINEで不安になったとき">
        <p>
          LINEの返信が遅いだけでは、相手の気持ちは決められません。部活や勉強、スマホを使える時間の決まりなど、理由は人によって違います。
        </p>
        <p>
          距離感の軸で「いつも一緒にいたい」に寄った人は、返信を待つ時間が長く感じやすいかもしれません。不安なときは、追いメッセージを重ねる前に、自分の予定を先に楽しむのも方法です。
        </p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の恋愛診断">
        <p>
          恋愛診断中学生や恋愛診断高校生を探している人でも、この診断は受けられます。質問は、クラスやグループ、メッセージなど、学校生活に近い場面でできています。
        </p>
        <Bullets
          items={[
            "大人の恋愛の場面や、答えにくい質問はありません。",
            "名前も登録もいらないので、学校の友達と結果だけを見せ合うこともできます。",
            "恋の悩みがつらくなったときは、ひとりで抱えずに、信頼できる友達や家族、先生に話してみてください。",
          ]}
        />
      </Section>

      <Section id="tomodachi" title="友達と結果を見せ合う楽しみ方">
        <p>
          友達と見せ合うときは、タイプの名前よりも、説明のどこが当てはまるかを話すのがおすすめです。シェア画像を使えば、答えを見せずに結果だけを送れます。
        </p>
        <p>タイプを順位のように比べたり、からかったりするのはやめましょう。どのタイプにも、恋のいいところが3つずつ書かれています。</p>
      </Section>

      <Section id="hoka" title="ほかの恋愛診断とのちがい">
        <p>
          恋愛診断には、質問数もタイプ数も違うものがたくさんあります。このページは12問・8タイプで、名前と生年月日を聞かないことが特徴です。
        </p>
        <p>
          ふたりの関係を見たいときは
          <Link prefetch={false} href="/aisho" className={linkCls}>
            ふたり相性みくじ
          </Link>
          、今日の恋の流れを見たいときは
          <Link prefetch={false} href="/" className={linkCls}>
            今日の恋みくじ
          </Link>
          が向いています。自分の傾向、ふたりの相性、今日の運勢と、目的で使い分けてください。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="love-type" />
    </div>
  );
}
