import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { ELEMENT_LABEL, SOULMATE_BANDS, SOULMATE_NAME_MAX, SOULMATE_PAIRS } from "@/lib/soulmate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";
import ContentImage from "./ContentImage";

// /soulmate page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: the band and element
// pair tables render from lib/soulmate.ts, birthdays are month/day only
// (year never used), nicknames only, inputs stay in localStorage and are
// never sent, same inputs always give the same score in either order.

const STEPS = [
  "あなたのニックネームと誕生月・誕生日を入れます。",
  "気になる人のニックネームと誕生月・誕生日を入れます。",
  "「ソウルメイト度をみる」を押すと、点数とタイトルが表示されます。",
] as const;

const ELEMENT_ROWS = [
  ["火", "おひつじ座、しし座、いて座"],
  ["地", "おうし座、おとめ座、やぎ座"],
  ["風", "ふたご座、てんびん座、みずがめ座"],
  ["水", "かに座、さそり座、うお座"],
] as const;

const FAQ = [
  {
    q: "運命の人占いは本当に当たりますか？",
    a: "未来や相手の気持ちを当てるものではありません。ふたりの縁を考える目安として、遊びの診断として使ってください。",
  },
  {
    q: "相手の誕生日がわからないときはどうしますか？",
    a: "この診断はふたりの誕生日（月と日）が必要です。わからないときは推測で入れず、知るきっかけができたときに試してください。",
  },
  {
    q: "点数が低かったら脈なしですか？",
    a: "脈なしという意味ではありません。どの点数でも前向きなタイトルがつき、点数はふたりの未来を決めるものではありません。",
  },
  {
    q: "同じ入力で何度も診断すると結果は変わりますか？",
    a: "変わりません。同じニックネームと誕生日なら、いつも同じ点数になります。別のふたりで診断することもできます。",
  },
  {
    q: "入力した名前と誕生日はほかの人に見られますか？",
    a: "見られません。入力は送信されず、この端末の中だけに保存されます。「入力を消す」でいつでも消せます。",
  },
  {
    q: "無料ですか？登録は必要ですか？",
    a: "無料で、登録もログインも必要ありません。何度でも診断できます。",
  },
  {
    q: "友達や推しとも診断できますか？",
    a: "できます。友達どうしや同性の相手、誕生日が公開されている推しとの組み合わせでも楽しめます。",
  },
  {
    q: "出会いのきっかけは、自分で増やせますか？",
    a: "増やせます。相手の名前や顔、出会う日を言い当てることはできませんが、部活や習い事、趣味の集まりなど、安心できる場所で人と話す機会を増やすことが近道です。",
  },
  {
    q: "中学生でも使えますか？",
    a: "使えます。本名や生まれた年は聞かず、大人の恋愛の場面もありません。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function SoulmateContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["soulmate"],
        "@id": "https://www.koimikujido-omikujido.com/soulmate#app",
        name: "運命の人占い（ソウルメイト診断）",
        url: "https://www.koimikujido-omikujido.com/soulmate",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description:
          "運命の人占いは、ふたりのニックネームと誕生日（月・日）だけでソウルメイト度がわかる無料のソウルメイト診断です。生まれた年は聞かず、入力は送信されません。登録不要で何度でも診断できます。",
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "運命の人占い", item: "https://www.koimikujido-omikujido.com/soulmate" },
        ],
      },
      {
        "@type": "HowTo",
        name: "運命の人占いのやり方",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "ソウルメイト度の5つのタイトル",
        itemListElement: SOULMATE_BANDS.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.title,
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

      <Section id="yarikata" title="運命の人占いのやり方">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p>やり方は、ふたりのニックネームと誕生日（月と日）を入れて、ボタンを押すだけです。登録も支払いもありません。</p>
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
          <ContentImage src="/images/content/soulmate.webp" alt="星空と桜の下、赤い糸で結ばれたふたりのことりのイラスト" caption="運命の糸は、星空の下で" />
        </div>
        <p>
          ニックネームは{SOULMATE_NAME_MAX}文字以内で、本名でなくて大丈夫です。入力はこの端末の中だけに保存されるので、次に開いたときも残っていますが、「入力を消す」でいつでも消せます。
        </p>
      </Section>

      <Section id="kekka" title="結果の見方：ソウルメイト度と5つのタイトル">
        <p>
          結果は、ソウルメイト度のパーセントと、点数で決まる5つのタイトルのどれか1つです。どのタイトルも前向きな言葉で、悪い結果はありません。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">点数</th>
              <th scope="col">タイトル</th>
              <th scope="col">言葉</th>
            </tr>
          </thead>
          <tbody>
            {SOULMATE_BANDS.map((b, i) => (
              <tr key={b.title}>
                <th scope="row">{i === SOULMATE_BANDS.length - 1 ? `${SOULMATE_BANDS[i - 1].min}点未満` : `${b.min}点以上`}</th>
                <td data-label="タイトル">{b.title}</td>
                <td data-label="言葉">{b.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          点数が低めでも、脈なしや相性が悪いという意味ではありません。タイトルの言葉を、ふたりの会話のきっかけとして使ってください。
        </p>
      </Section>

      <Section id="genso" title="星座と4つの元素（火・地・風・水）">
        <p>
          点数の土台は、ふたりの星座が属する元素の組み合わせです。12星座は火・地・風・水の4つの元素に分かれていて、各元素に3つの星座があります。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">元素</th>
              <th scope="col">星座</th>
            </tr>
          </thead>
          <tbody>
            {ELEMENT_ROWS.map(([element, signs]) => (
              <tr key={element}>
                <th scope="row">{element}</th>
                <td data-label="星座">{signs}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          星座は誕生日の月と日だけで決まります。生まれた年は使わないので、ソウルメイト生年月日を全部入れる診断とは違い、月日だけでも診断できます。
        </p>
      </Section>

      <Section id="kumiawase" title="元素の組み合わせ10通り">
        <p>
          元素の組み合わせは、順番を区別しない10通りです。結果の画面では、ふたりの星座と元素、そして組み合わせの言葉が表示されます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">組み合わせ</th>
              <th scope="col">言葉</th>
            </tr>
          </thead>
          <tbody>
            {SOULMATE_PAIRS.map((p) => (
              <tr key={p.elements.join("-")}>
                <th scope="row">
                  {ELEMENT_LABEL[p.elements[0]]} × {ELEMENT_LABEL[p.elements[1]]}
                </th>
                <td data-label="言葉">{p.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          同じ元素どうしは感じ方が似ていて、違う元素どうしは足りないところを補い合う、という読み方です。どの組み合わせにも、ふたりらしい良さがあります。
        </p>
      </Section>

      <Section id="toha" title="運命の人占いとは？">
        <p>
          運命の人占いとは、気になる相手との縁の深さを、誕生日や名前などの材料から占うもののことです。運命の人診断やソウルメイト診断とも呼ばれ、ふたりの結びつきを点数やタイプで表す形が多くあります。
        </p>
        <p>
          恋ことみくじの診断は、星座の元素の組み合わせを土台にした、このサイトのためのオリジナルです。ほかの診断の点数や言葉は使っていません。
        </p>
        <p>
          ツインレイが本当にいるのか、誰にでも一人がいるのかは、科学で証明された話ではありません。信じるかどうかは人それぞれで、この診断がその答えを決めることはありません。
        </p>
        <p>
          運命の人のイニシャルや容姿を当てる占いもありますが、このページでは名前と誕生日から相性の目安だけを見ます。イニシャルや見た目を約束するものではありません。
        </p>
      </Section>

      <Section id="ataru" title="運命の人占いは当たる？">
        <p>
          運命の人占いは、相手の名前や顔、出会う日を言い当てるものではありません。この診断も遊びの目安で、点数はふたりの本当の相性や未来を決めるものではありません。
        </p>
        <p>
          「当たっている」と感じるのは、結果の言葉の中に、ふたりの様子と重なる部分を見つけたときです。当てはまる部分だけを拾い、違うと感じる部分は無理に受け入れなくて大丈夫です。
        </p>
        <p>診断はエンターテインメントです。運命の人かどうかは、点数ではなく実際のやりとりの中で少しずつ見えてきます。</p>
      </Section>

      <Section id="sign" title="ソウルメイトのサインと確かめ方">
        <p>
          ソウルメイトのサインとしてよく言われるのは、初対面なのに懐かしい、沈黙が苦にならない、といった感覚です。ただ、その感覚だけで運命の人と決めることはできません。
        </p>
        <Bullets
          items={[
            "自然体でいられるか。無理に話題を探さなくても、一緒にいて落ち着く。",
            "話し合えるか。意見が違ったときに、黙り込まずに言葉で伝え合える。",
            "大切にしてくれるか。約束を守り、こちらの都合や気持ちを尊重してくれる。",
          ]}
        />
        <p>
          ツインレイという言葉もありますが、診断で本物かどうかを断定することはできません。占いの言葉より、相手の実際の態度と、自分が安心できているかを見てください。
        </p>
      </Section>

      <Section id="tanjoubi" title="誕生日と名前で何が変わる？">
        <p>
          点数は、元素の組み合わせを土台に、ふたりのニックネームと誕生日で少しだけ変わります。同じふたりを同じ入力で診断すると、いつも同じ結果になります。
        </p>
        <Bullets
          items={[
            "誕生日は月と日だけを使い、生まれた年は使いません。",
            "同じ誕生月どうしは、点数が少し上がります。",
            "あなたと気になる人を入れ替えても、点数は同じです。",
            "ニックネームを変えると、点数が少し変わることがあります。",
          ]}
        />
        <p>
          相手の誕生日がわからないときは、この診断はできません。推測で入れるより、誕生日を知るきっかけができたときに試してみてください。
        </p>
      </Section>

      <Section id="kataomoi" title="片思い・友達・推しとの使い方">
        <p>
          片思い中でも、気になる人を入れて診断できます。友達どうしや同性の相手、誕生日が公開されている推しとの組み合わせでも、同じように楽しめます。
        </p>
        <p>
          結果は、告白していいかどうかを決めるものではありません。タイトルの言葉をきっかけに、相手の好きなものを聞いてみるなど、小さな一歩に使ってください。
        </p>
        <p>
          相手の気持ちのサインを整理したいときは、
          <Link prefetch={false} href="/signs" className={linkCls}>
            脈ありサインチェック
          </Link>
          も合わせて使えます。
        </p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の使い方">
        <p>
          中学生や高校生でも、この診断はそのまま使えます。本名も生まれた年も聞かないので、友達と結果を見せ合っても大丈夫です。
        </p>
        <Bullets
          items={[
            "本名、住所、学校名などの個人情報は入力しない。",
            "結果の点数で、相手や自分を決めつけたり、からかったりしない。",
            "無料と書いてあっても、途中で支払いを求める占いには注意する。",
          ]}
        />
        <p>恋の悩みがつらくなったときは、ひとりで抱えずに、信頼できる友達や家族、先生に話してみてください。</p>
      </Section>

      <Section id="deai" title="出会いのきっかけを増やす小さな工夫">
        <p>
          運命の人の名前や顔、出会う日を言い当てることはできません。でも、出会いのきっかけそのものは、日常の中で少しずつ増やせます。大切なのは、安心できる場所で、無理のない範囲で人と話す機会を増やすことです。
        </p>
        <Bullets
          items={[
            "部活や習い事、趣味の集まりなど、好きなことが同じ人と会える場所に顔を出してみる。",
            "友だちの輪を少し広げてみる。友だちの友だちと話す機会が、新しい出会いにつながることもあります。",
            "あいさつと短い会話を大切にする。名前を覚えて呼ぶだけでも、距離は少し近づきます。",
            "自分の好きなことを続ける。楽しそうにしている姿は、話しかけるきっかけになります。",
            "学校や地域の行事に参加してみる。いつもと違う人と話す機会が生まれます。",
          ]}
        />
        <p>
          SNSで知らない人とふたりで会う約束はしないでください。出会いは、学校や習い事など、周りに大人がいる安心できる場所からで十分です。焦らず、自分の毎日を楽しみながら、きっかけを増やしていきましょう。
        </p>
      </Section>

      <Section id="hoka" title="ほかの診断との使い分け">
        <p>
          ふたりの関係を別の角度で見たいときは、
          <Link prefetch={false} href="/aisho" className={linkCls}>
            ふたり相性みくじ
          </Link>
          が向いています。今日の恋の流れを見たいときは、
          <Link prefetch={false} href="/" className={linkCls}>
            今日の恋みくじ
          </Link>
          を引いてみてください。
        </p>
        <p>運命の人かどうかを占う、ふたりの相性を見る、今日の運勢を引く、と目的で使い分けてください。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="soulmate" />
    </div>
  );
}
