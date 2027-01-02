import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { SHOKUBA_SIGNS, signsVariantResult } from "@/lib/signs-variants";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";

// /signs/shokuba body (PHASE 6). Main keyword 職場 脈ありサイン. Written
// kindly for workplace, part-time job and school club alike, with work
// boundaries and power-difference safety. Answers never leave the browser.

export const SIGNS_SHOKUBA_TITLE = "職場 脈ありサイン｜10問の職場・バイト脈ありチェック（無料）｜恋ことみくじ";
export const SIGNS_SHOKUBA_DESCRIPTION =
  "職場 脈ありサインを10問の「はい・いいえ」で無料チェック。仕事の親切との違い、休憩時間やシフトに表れるサイン、バイトや部活での見かた、立場の差があるときの安全な考え方までやさしく解説します。答えはどこにも送られません。";

const STAGE_ROWS = [
  { range: "0〜2個", yes: 0, next: "笑顔のあいさつと仕事の信頼から" },
  { range: "3〜5個", yes: 3, next: "休憩時間の短い会話を増やす" },
  { range: "6〜8個", yes: 6, next: "趣味や休みの日の話に質問を返す" },
  { range: "9〜10個", yes: 9, next: "断りやすい言い方で小さな誘いを" },
] as const;

const FAQ = [
  {
    q: "職場で親切にしてくれるのは脈ありですか？",
    a: "親切だけでは判断できません。仕事として誰にでも親切な人もいます。あなたにだけの態度か、仕事の外でも関わりがあるかを見てみてください。",
  },
  {
    q: "バイト先や部活の相手でも使えますか？",
    a: "使えます。シフトや休憩時間、帰り道など、バイトや部活の毎日で見られるサインを質問にしています。学生の方も安心して使ってください。",
  },
  {
    q: "上司や先輩が相手のときはどう考えればいいですか？",
    a: "立場に差がある相手とは、特に慎重に考えてください。断りにくい立場で誘われたり、困るような言動があったりしたら、ひとりで抱えず、信頼できる大人や相談窓口に話してください。あなたの安全が一番大切です。",
  },
  {
    q: "仕事用の連絡先に私用のメッセージを送ってもいいですか？",
    a: "仕事用の連絡は仕事の範囲にとどめるのが安心です。私用の話は、休憩時間などの自然な場面で、相手が嫌がっていないか確かめながらにしましょう。",
  },
  {
    q: "答えはどこかに送られますか？",
    a: "送られません。答えはこの画面の中だけで使われ、ニックネームの入力も登録もいりません。相手の名前を入力することもありません。",
  },
  {
    q: "サインが少なかったら、あきらめたほうがいいですか？",
    a: "あきらめる必要はありません。職場では仕事に集中するのが普通なので、まずは安心できる仕事仲間として信頼を育てることが近道です。",
  },
  {
    q: "このチェックは無料ですか？",
    a: "無料です。何回でもやり直せて、料金や登録はいりません。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function SignsShokubaContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "脈ありサインチェック", item: "https://www.koimikujido-omikujido.com/signs" },
          { "@type": "ListItem", position: 3, name: "職場 脈ありサイン", item: "https://www.koimikujido-omikujido.com/signs/shokuba" },
        ],
      },
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["signs-shokuba"],
        "@id": "https://www.koimikujido-omikujido.com/signs/shokuba#app",
        name: "職場 脈ありサインチェック",
        url: "https://www.koimikujido-omikujido.com/signs/shokuba",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description: SIGNS_SHOKUBA_DESCRIPTION,
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="how-to-check" title="職場 脈ありサインのチェック方法">
        <p>職場 脈ありサインは、最近の仕事（バイト・部活）の様子を思い出しながら10問に答えるだけでチェックできます。</p>
        <ol className="grid gap-3">
          {[
            "気になる相手を1人だけ思い浮かべます。",
            "10個の質問に、ここ最近の様子で「はい」か「いいえ」を選びます。",
            "見つかったサインの数と、今の段階、アドバイスが表示されます。",
          ].map((text, i) => (
            <li key={text} className="flex items-start gap-4 rounded-card border border-line bg-surface p-4 leading-7">
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-display font-extrabold text-primary-text">
                {i + 1}
              </span>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">質問</th>
              <th scope="col">見ているサイン</th>
            </tr>
          </thead>
          <tbody>
            {SHOKUBA_SIGNS.questions.map((q, i) => (
              <tr key={q}>
                <th scope="row" className="whitespace-normal">{i + 1}. {q}</th>
                <td data-label="見ているサイン">
                  {["仕事以外の関わり", "合間の時間の使い方", "あなたの予定への関心", "困りごとへの気づき", "あなたをよく見ているか", "心をひらいているか", "いない日の心配", "ふたりの時間", "好きなものの記憶", "仕事の外への一歩"][i]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="result-stages" title="結果の4つの段階">
        <p>結果はパーセントではなく、見つかったサインの数で表示します。相手の気持ちを数字で決めつけないためです。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">サインの数</th>
              <th scope="col">結果</th>
              <th scope="col">次の一歩</th>
            </tr>
          </thead>
          <tbody>
            {STAGE_ROWS.map(({ range, yes, next }) => (
              <tr key={range}>
                <th scope="row">{range}</th>
                <td data-label="結果">{signsVariantResult(SHOKUBA_SIGNS, yes).title}</td>
                <td data-label="次の一歩">{next}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>サインが少なくても、それは「脈なし」の証明ではありません。職場では仕事に集中するのが普通だからです。</p>
      </Section>

      <Section id="work-kindness" title="仕事の親切と脈ありの違い">
        <p>仕事の親切と脈ありの違いは、あなたにだけの態度があるかどうかです。</p>
        <p>
          仕事を教えてくれる、困ったときに助けてくれるのは、良い仕事仲間の証拠でもあります。そこに、仕事以外の話をしてくる、休みの日のことを聞いてくる、あなたが休んだ日に心配してくれる、といった関わりが重なると、個人的な関心の可能性が高くなります。
        </p>
        <p>ほかの人への態度と比べてみると、判断しやすくなります。</p>
      </Section>

      <Section id="break-time" title="休憩時間と帰り道に表れるサイン">
        <p>休憩時間の使い方には、相手の気持ちが表れやすいです。</p>
        <Bullets
          items={[
            "休憩時間にあなたの近くで話すことが多い",
            "帰り道や駅までの道で、自然に一緒に歩く",
            "あなたのシフトや予定を気にして聞いてくる",
            "みんなの前だけでなく、ふたりで話す時間もある",
          ]}
        />
        <p>ただし、相手が休みたい時間もあるので、無理に話しかけ続けない配慮も大切です。</p>
      </Section>

      <Section id="part-time-and-club" title="バイト・部活での見かた">
        <p>バイトや部活でも、見かたは職場と同じです。</p>
        <p>
          シフトが重なる日に話しかけてくれる、部活の休憩に隣に座る、帰り道に趣味の話をしてくれる。毎日の小さな関わりの積み重ねを見てみましょう。同じ場所にいること自体は好意とは別なので、相手からの働きかけに注目してください。
        </p>
        <p>学生の方は、勉強や部活の時間を大切にしながら、無理のないペースで考えてくださいね。</p>
      </Section>

      <Section id="boundaries" title="立場の差があるときの安全な考え方">
        <p>上司・先輩と後輩のように立場に差があるときは、特に慎重に考えることが大切です。</p>
        <Bullets
          items={[
            "断りにくい立場で誘われたら、無理に合わせなくて大丈夫です",
            "困るような言動や、しつこい誘いがあったら、ひとりで抱えないでください",
            "信頼できる大人、家族、先生、職場の相談窓口に話す選択肢があります",
            "仕事用の連絡先は、仕事の範囲で使うのが安心です",
          ]}
        />
        <p>
          あなたの安全と、仕事や学校の毎日が何より大切です。つらいときの相談先は
          <Link href="/disclaimer" prefetch={false} className={linkCls}>免責事項・困ったときの相談先</Link>
          にもまとめています。
        </p>
      </Section>

      <Section id="not-a-sign" title="脈ありに見えて、そうでもない職場の様子">
        <p>誰にでも同じように接する人の様子は、脈ありとは限りません。</p>
        <Bullets
          items={[
            "仕事の話だけが多く、私的な話題はほとんどない",
            "誰にでも同じように親切で、あなたへの特別さが見えない",
            "誘っても「忙しいから」のまま、予定が進まない",
            "ほかの好きな人の話を、よく相談してくる",
          ]}
        />
        <p>仕事の親切は、それ自体が素敵なことです。恋愛のサインと分けて受け取ると、気持ちが楽になります。</p>
      </Section>

      <Section id="next-step" title="職場から次の一歩へ">
        <p>職場での次の一歩は、仕事の信頼を土台にした小さな会話から始めるのがおすすめです。</p>
        <p>
          休憩時間に趣味や休みの日の話を少しずつ増やし、相手の反応を見ながら進みましょう。誘うときは断りやすい言い方にして、仕事の関係が気まずくならない配慮を忘れずに。
        </p>
        <p>
          仕事の外での様子も含めて見たいときは、
          <Link href="/signs" prefetch={false} className={linkCls}>脈ありサインチェック</Link>
          も使えます。無料で、答えはどこにも送られません。
        </p>
        <p>このチェックは、相手の気持ちを当てるものではなく、楽しみながら自分の気持ちを整理するためのやさしい目安です。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="signs-shokuba" />
    </div>
  );
}
