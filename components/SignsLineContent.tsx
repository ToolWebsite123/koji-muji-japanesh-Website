import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { LINE_SIGNS, signsVariantResult } from "@/lib/signs-variants";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";

// /signs/line body (PHASE 6). Main keyword 脈あり LINEサイン. Questions and
// stage titles render from lib/signs-variants.ts so they cannot drift from
// the check. Answers never leave the browser.

export const SIGNS_LINE_TITLE = "脈あり LINEサイン｜10問のLINE脈ありチェック（無料・登録なし）｜恋ことみくじ";
export const SIGNS_LINE_DESCRIPTION =
  "脈あり LINEサインを10問の「はい・いいえ」で無料チェック。返信の速さ、既読スルー、スタンプ、誰から始まるかなど、LINEの脈ありサインと脈なしの見かたをやさしく解説します。答えはどこにも送られません。";

const STAGE_ROWS = [
  { range: "0〜2個", yes: 0, next: "会ったときのあいさつから始める" },
  { range: "3〜5個", yes: 3, next: "答えやすい短い質問から始める" },
  { range: "6〜8個", yes: 6, next: "相手の話に一歩ふみこみ、日常も送ってみる" },
  { range: "9〜10個", yes: 9, next: "「今度」の話を予定に変える" },
] as const;

const FAQ = [
  {
    q: "LINEの返信が速いのは脈ありですか？",
    a: "返信の速さだけでは決められません。もともと即レスの人もいるので、質問が返ってくるか、相手から話題が始まるかなど、ほかのサインと重なるかを見ましょう。",
  },
  {
    q: "既読スルーは脈なしですか？",
    a: "既読スルーだけでは脈なしとは言えません。忙しいときや、返事を考えているときにも既読はつきます。間があいても返信が戻ってくるかどうかが大切です。",
  },
  {
    q: "スタンプばかりの返信は脈なしですか？",
    a: "スタンプだけでは判断できません。文章が苦手な人もいます。スタンプに加えて、ときどき文章や質問が返ってくるかを見てみてください。",
  },
  {
    q: "答えはどこかに送られますか？",
    a: "送られません。答えはこの画面の中だけで使われ、ニックネームの入力も登録もいりません。相手の名前を入力することもありません。",
  },
  {
    q: "脈ありなのにLINEをしない人はいますか？",
    a: "います。文字のやり取りが苦手な人や、会って話すほうが好きな人は、LINEが短くても会うと楽しそうに話してくれます。会ったときの様子とあわせて見ましょう。",
  },
  {
    q: "返信が来ないとき、追いメッセージを送ってもいいですか？",
    a: "何度も送るのは控えめがおすすめです。相手のペースを尊重するほうが、安心感につながります。待つ時間がつらい日は、スマホを置いて自分の時間を楽しんでください。",
  },
  {
    q: "このチェックは無料ですか？",
    a: "無料です。何回でもやり直せて、料金や登録はいりません。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function SignsLineContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "脈ありサインチェック", item: "https://www.koimikujido-omikujido.com/signs" },
          { "@type": "ListItem", position: 3, name: "脈あり LINEサイン", item: "https://www.koimikujido-omikujido.com/signs/line" },
        ],
      },
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["signs-line"],
        "@id": "https://www.koimikujido-omikujido.com/signs/line#app",
        name: "脈あり LINEサインチェック",
        url: "https://www.koimikujido-omikujido.com/signs/line",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description: SIGNS_LINE_DESCRIPTION,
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

      <Section id="how-to-check" title="脈あり LINEサインのチェック方法">
        <p>脈あり LINEサインは、最近のトーク画面を思い出しながら10問に答えるだけでチェックできます。</p>
        <ol className="grid gap-3">
          {[
            "気になる相手とのLINEを、ここ最近の様子で思い出します。",
            "10個の質問に「はい」か「いいえ」で答えます。わからないものは「いいえ」で大丈夫です。",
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
            {LINE_SIGNS.questions.map((q, i) => (
              <tr key={q}>
                <th scope="row" className="whitespace-normal">{i + 1}. {q}</th>
                <td data-label="見ているサイン">
                  {["相手から始まる連絡", "遅れても戻ってくる誠実さ", "話を続けたい気持ち", "気持ちを言葉にする姿勢", "あなたへの関心と記憶", "日常を分け合いたい気持ち", "既読のあとの返信", "会いたい気持ちの具体化", "新しい話題の提供", "ふたりの時間"][i]}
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
                <td data-label="結果">{signsVariantResult(LINE_SIGNS, yes).title}</td>
                <td data-label="次の一歩">{next}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>サインが少なくても、それは「脈なし」の証明ではありません。LINEが苦手な人や、会って話すほうが好きな人もいます。</p>
      </Section>

      <Section id="reply-speed" title="返信の速さで脈ありは分かる？">
        <p>返信の速さだけでは、脈ありかどうかは分かりません。</p>
        <p>
          部活やバイト、勉強の時間は人によって違い、スマホを見る頻度も大きく変わります。大切なのは速さそのものより、遅れたときに一言そえて戻ってくるか、数週間の流れで会話が続いているかです。
        </p>
        <p>もともと即レスの人が、あなたにだけ速いのか、誰にでも速いのかも比べてみましょう。</p>
      </Section>

      <Section id="read-receipts" title="既読スルーと未読スルーの見かた">
        <p>既読スルーは、脈なしの証拠ではありません。</p>
        <p>
          既読がつくのは、相手がトークを開いたという意味だけです。返事を考えているときや、忙しい合間に確認しただけのときにも既読はつきます。間があいても返信が戻ってくるなら、話を続けたい気持ちがあると考えられます。
        </p>
        <p>未読のまま何日も続く場合は、相手が忙しいか、連絡のペースが合っていない可能性があります。追いメッセージを重ねず、会ったときの様子もあわせて見ましょう。</p>
      </Section>

      <Section id="stamps-and-questions" title="スタンプと質問に表れるサイン">
        <p>スタンプの多さより、質問が返ってくるかどうかが大切なサインです。</p>
        <Bullets
          items={[
            "あなたの話に「それでどうなったの？」と質問が返ってくる",
            "前に話した話題を覚えていて、後日聞いてくれる",
            "写真や日常の小さなできごとを送ってくれる",
            "スタンプに加えて、ときどき文章で気持ちが伝わる",
          ]}
        />
        <p>反対に、いつも短い返事で終わり、話題を広げてくれない状態が続くときは、今は友達の距離と考えてみましょう。</p>
      </Section>

      <Section id="who-starts" title="誰から始まるかが大事な理由">
        <p>LINEの脈ありサインで一番見たいのは、誰から話題が始まるかです。</p>
        <p>
          用事がなくても相手からLINEが来る、あなたが送る前に新しい話題が始まる、グループだけでなくふたりのトークでも話してくれる。これらは「あなたと話したい」という気持ちの表れです。
        </p>
        <p>こちらからしか送っていない状態が続くなら、送る回数を増やすより、会ったときの会話を増やすほうが近道になることがあります。</p>
      </Section>

      <Section id="not-a-sign" title="脈ありに見えて、そうでもないLINE">
        <p>誰にでも同じように明るく返す人のLINEは、脈ありとは限りません。</p>
        <Bullets
          items={[
            "誰にでも即レスで、スタンプも多い（その人の性格の可能性）",
            "用事のあるときだけ連絡が来て、用事が終わると途切れる",
            "「今度ね」のまま、日にちや場所の話が進まない",
            "ほかの好きな人の話を、よく相談してくる",
          ]}
        />
        <p>ほかの人への態度と同じなら、その人の連絡スタイルである可能性が高いです。あなたにだけの特別さがあるかを見ましょう。</p>
      </Section>

      <Section id="next-step" title="LINEから次の一歩へ">
        <p>LINEのサインが重なってきたら、次は小さな約束をひとつ作るのがおすすめです。</p>
        <p>
          「今度」の話が出たら、日にちや場所を具体的に決めてみましょう。まだサインが少ないときは、答えやすい短い質問から始めて、相手のペースを尊重しながら接点を増やしてください。
        </p>
        <p>
          会ったときの様子も含めて見たいときは、
          <Link href="/signs" prefetch={false} className={linkCls}>脈ありサインチェック</Link>
          、片思い中の気持ちを整理したいときは
          <Link href="/kataomoi" prefetch={false} className={linkCls}>片思い占い</Link>
          も使えます。どちらも無料で、答えはどこにも送られません。
        </p>
        <p>このチェックは、相手の気持ちを当てるものではなく、楽しみながら自分の気持ちを整理するためのやさしい目安です。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="signs-line" />
    </div>
  );
}
