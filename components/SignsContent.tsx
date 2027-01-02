import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { SIGN_QUESTIONS, signResult } from "@/lib/signs";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";
import ContentImage from "./ContentImage";

// /signs page body supplied by the owner (2026-12-20), checked against the
// code: the question table and ItemList render from SIGN_QUESTIONS and the
// stage titles from signResult() in lib/signs.ts, so they cannot drift from
// the check itself. Answers never leave the browser (SignsCheck is local
// state only, no requests), redo is free, teen-safe wording throughout.

const STEPS = [
  "気になる相手を1人だけ思いうかべます。",
  "10個の質問に、ここ最近の様子で「はい」か「いいえ」を選びます。",
  "見つかったサインの数と、今の段階、アドバイスが表示されます。",
] as const;

const QUESTION_SIGNS = [
  "相手から関わろうとしているか",
  "連絡を続けたい気持ち",
  "あなたへの関心",
  "視線（あなたを見ているか）",
  "ふたりの時間",
  "心をひらいているか（自己開示）",
  "あなたをよく見ているか",
  "気づかい",
  "いっしょにいて楽しいか",
  "次も会いたい気持ち",
] as const;

const STAGE_ROWS = [
  { range: "0〜2個", yes: 0, next: "笑顔のあいさつから始める" },
  { range: "3〜5個", yes: 3, next: "あいさつや短い会話を少しずつ増やす" },
  { range: "6〜8個", yes: 6, next: "相手の話にもう一歩ふみこみ、小さな約束をひとつ作る" },
  { range: "9〜10個", yes: 9, next: "あなたの「うれしい」を言葉にして返す" },
] as const;

const DANJO_ROWS = [
  ["男性・男子", "ふたりで会う予定を作ろうとする、困ったときに助けてくれる", "「嫌われたくない」気持ちから、はっきり動かない人もいる"],
  ["女性・女子", "自分のことや悩みを話してくれる、話をよく覚えている", "誰にでも明るく話す人は、ほかの人との差を見る"],
  ["奥手男子", "目が合う、近くにいる、短くても返信が続く", "自分から誘わないので、行動の少なさだけで判断しない"],
  ["年上女性", "相談にのってくれる、気にかけてくれる", "面倒見のよさとの区別は、ふたりの時間があるかで見る"],
  ["職場の人", "仕事以外の話をしてくる、休みの日のことを聞いてくる", "仕事の親切と分けて、仕事の外での関わりを見る"],
] as const;

const FAQ = [
  {
    q: "脈あり診断は当たりますか？",
    a: "脈あり診断は、相手の気持ちを正確に当てるものではありません。あなたが見た行動を整理して、次に何をするかを考えるための目安です。",
  },
  {
    q: "ChatGPTで脈ありかどうか診断できますか？",
    a: "AIに相談すると、あなたの書きかたに合わせた答えになりやすいという声があります。恋ことみくじの脈あり診断はAIを使わず、10個の決まった質問で同じように数えます。",
  },
  {
    q: "よく目が合うのは脈ありですか？",
    a: "脈ありの可能性はありますが、目が合うだけでは決められません。話しかけてくる、前の話を覚えているなど、ほかのサインと重なるかを見ましょう。",
  },
  {
    q: "好きなタイプや恋人がいるかを聞かれたら脈ありですか？",
    a: "恋愛の話題をふってくるのは、あなたに関心があるサインのひとつです。ただ、話のきっかけとして聞く人もいるので、ほかの行動とあわせて考えましょう。",
  },
  {
    q: "親切にしてくれるのは脈ありですか？",
    a: "親切だけでは判断できません。あなたにだけ特別な態度か、ほかの人にも同じかを比べてみてください。",
  },
  {
    q: "答えはどこかに送られますか？",
    a: "送られません。答えはこの画面の中だけで使われ、ニックネームの入力も登録もいりません。",
  },
  {
    q: "サインが少なかったら、あきらめたほうがいいですか？",
    a: "あきらめる必要はありません。サインが少ないのは、まだおたがいを知る前の段階だからかもしれません。あいさつや短い会話から、少しずつ接点を増やしてみましょう。",
  },
  {
    q: "はっきりモードとは何ですか？",
    a: "チェックの上にあるスイッチで、オンにすると結果のアドバイスが少しはっきりした言い方になります。最初はオフで、きつい言葉や結果を決めつける言葉は使いません。いつでもオフに戻せます。",
  },
  {
    q: "脈あり診断は無料ですか？",
    a: "無料です。何回でもやり直せて、料金や登録はいりません。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function SignsContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["signs"],
        "@id": "https://www.koimikujido-omikujido.com/signs#app",
        name: "脈あり診断（脈ありサインチェック）",
        url: "https://www.koimikujido-omikujido.com/signs",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description:
          "脈あり診断を10問の「はい・いいえ」で無料チェック。答えはどこにも送られません。脈ありサインと脈なしサイン、男性・女性の違い、LINEの見かた、脈なしから脈ありへの一歩までやさしく解説します。",
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "脈ありサインチェック", item: "https://www.koimikujido-omikujido.com/signs" },
        ],
      },
      {
        "@type": "HowTo",
        name: "脈あり診断のやり方",
        totalTime: "PT1M",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "脈あり診断の10の質問",
        itemListElement: SIGN_QUESTIONS.map((name, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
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

      <Section id="yarikata" title="脈あり診断のやり方">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p>脈あり診断は、1分ほどで終わります。思い出すのは、最近の実際のやり取りだけで大丈夫です。</p>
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
          <ContentImage src="/images/content/signs.webp" alt="光るハートの吹き出しに囲まれた、ほっぺの赤いことりのイラスト" caption="脈ありのサインは、小さな積み重ね" />
        </div>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">質問</th>
              <th scope="col">見ているサイン</th>
            </tr>
          </thead>
          <tbody>
            {SIGN_QUESTIONS.map((q, i) => (
              <tr key={q}>
                <th scope="row" className="whitespace-normal">
                  {i + 1}. {q}
                </th>
                <td data-label="見ているサイン">{QUESTION_SIGNS[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          わからない質問は、無理に「はい」にしないでください。「いいえ」は「脈がない」という意味ではなく、「まだ見えていない」という意味です。
        </p>
      </Section>

      <Section id="kekka" title="脈あり診断の結果：4つの段階">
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
                <td data-label="結果">{signResult(yes).title}</td>
                <td data-label="次の一歩">{next}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>サインが少なくても、それは「脈なし」の証明ではありません。相手があなたのことを、まだよく知らないだけのこともあります。</p>
      </Section>

      <Section id="myakuari-toha" title="脈ありとは？脈なしとの違い">
        <p>
          脈ありとは、相手があなたに好意をもっていそうで、恋人になれる見込みがある状態のことです。反対に脈なしは、今のところ恋愛の相手として見られていない状態をいいます。
        </p>
        <p>
          脈ありと脈なしの違いは、1つの行動ではなく、行動の積み重ねにあらわれます。たとえば「目が合った」だけでは決められませんが、目が合う、話しかけてくる、予定を聞いてくるが重なれば、脈ありの可能性は高くなります。
        </p>
      </Section>

      <Section id="sign" title="片思い中に見つけたい脈ありサイン">
        <p>片思い中に見つけたい脈ありサインを、場面ごとにまとめました。いくつも当てはまるほど、好意のサインが重なっている状態に近づきます。</p>
        <Bullets
          items={[
            <>
              <strong>会話：</strong>相手から質問が返ってくる。前に話したことを覚えていて「あれ、どうなった？」と聞いてくる。
            </>,
            <>
              <strong>連絡：</strong>用事がなくても連絡が来る。返信が遅れても、途切れずに必ず戻ってくる。
            </>,
            <>
              <strong>視線と距離：</strong>よく目が合う。目が合うと笑う。近くに来たり、隣に座ったりする。
            </>,
            <>
              <strong>恋愛の話題：</strong>好きなタイプや、恋人がいるかを聞いてくる。自分に恋人がいないことを話してくる。
            </>,
            <>
              <strong>気づかい：</strong>体調や困りごとに気づいて声をかけてくれる。誕生日を覚えていてくれる。
            </>,
            <>
              <strong>予定：</strong>「今度◯◯に行こう」が、日にちや場所の話まで具体的になっていく。ふたりで出かけようと誘ってくれる。
            </>,
            <>
              <strong>SNS：</strong>投稿にいいねやコメントをくれる。写真や日常のできごとを送ってくれる。
            </>,
          ]}
        />
      </Section>

      <Section id="danjo" title="脈ありサイン：男性と女性で違いはある？">
        <p>脈ありサインは、男性と女性で大きくは変わりません。ただ、気持ちの出しかたには、性格や年齢、場所による違いがあります。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">相手</th>
              <th scope="col">出やすい脈ありサイン</th>
              <th scope="col">気をつけたい点</th>
            </tr>
          </thead>
          <tbody>
            {DANJO_ROWS.map(([who, sign, care]) => (
              <tr key={who}>
                <th scope="row">{who}</th>
                <td data-label="出やすい脈ありサイン">{sign}</td>
                <td data-label="気をつけたい点">{care}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>どの相手でも大切なのは、あなたにだけの態度があるかどうかです。ほかの人への接しかたと比べてみましょう。</p>
      </Section>

      <Section id="myakunashi" title="脈なしサインと「脈ありに見えて脈なし」">
        <p>脈なしサインは、相手からの関わりが少ない状態です。次のような様子が続くときは、今は友達の距離と考えるのが自然です。</p>
        <Bullets
          items={[
            "相手から連絡や話しかけがほとんどない",
            "返信がいつも短く、質問が返ってこない",
            "誘っても「今度ね」のまま、日にちが決まらない",
            "ほかの好きな人や、昔好きだった人の話をよくする",
          ]}
        />
        <p>
          脈ありに見えて脈なしなのは、誰にでも同じように優しい人や、ノリがよい人の場合です。男性でも女性でも、親切やスタンプの多さだけでは判断できません。ほかの人への態度と同じなら、その人の性格である可能性が高いです。
        </p>
      </Section>

      <Section id="line" title="LINEやDMでわかる脈あり・脈なし">
        <p>
          LINEやインスタのDMでは、1通ではなく、数週間のやり取りの流れを見ます。返信の速さは、部活や仕事、スマホの使いかたで人によって大きく変わるからです。
        </p>
        <p>
          LINEの脈ありサインは、質問が返ってくる、写真や日常のできごとを送ってくる、返信が遅れても「ごめん」と戻ってくる、未来の予定の話が出る、などです。LINEの脈なしサインは、こちらからしか送っていない、短い返事で終わる、話題を広げてくれない状態が続くことです。
        </p>
        <p>返信が遅いだけでは脈なしとは言えません。もともと連絡が苦手な人もいるので、会ったときの態度とあわせて見ましょう。</p>
        <p>
          脈ありなのにLINEをしない人もいます。文字のやり取りが苦手な人や、会って話すほうが好きな人は、LINEが短くても、会うと楽しそうに話してくれます。
        </p>
        <p>
          マッチングアプリの場合は、メッセージが続くか、会う日が具体的に決まるかを見ます。アプリは18歳以上が使うものなので、中学生・高校生は学校やふだんの生活での様子で考えてください。
        </p>
        <p>
          LINEだけに絞って見たいときは
          <Link href="/signs/line" prefetch={false} className={linkCls}>
            脈あり LINEサインチェック
          </Link>
          、職場・バイト・部活の相手なら
          <Link href="/signs/shokuba" prefetch={false} className={linkCls}>
            職場 脈ありサインチェック
          </Link>
          も使えます。どちらも10問で、答えはどこにも送られません。
        </p>
      </Section>

      <Section id="kotsu" title="脈ありサインを見るときの3つのコツ">
        <ol className="grid gap-3 md:grid-cols-3">
          {[
            ["1つのサインだけで決めない", "いくつかの場面のサインが重なっているかを見ます。"],
            [
              "「いつもの相手」と比べる",
              "もともと即レスの人や、誰にでも笑顔の人もいます。あなたへの態度と、ほかの人への態度の差を見ます。",
            ],
            [
              "相手を試さない",
              "わざと返信を遅らせたり、ほかの人と仲よくして反応を見たりすると、関係がこじれることがあります。自然なやり取りで見ましょう。",
            ],
          ].map(([name, text], i) => (
            <li key={name} className="flex items-start gap-4 rounded-card border border-line bg-surface p-4 leading-7">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-display font-extrabold text-primary-text"
              >
                {i + 1}
              </span>
              <p>
                <strong>{name}：</strong>
                {text}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="ippo" title="脈なしから脈ありへ：今日からできる一歩">
        <p>脈なしから脈ありへ変わることはあります。恋は、おたがいを知ることから始まるからです。</p>
        <Bullets
          items={[
            <>
              <strong>まだ接点が少ないとき：</strong>笑顔のあいさつと、答えやすい一言から始めます。「この前話していた映画、見た？」くらいで十分です。
            </>,
            <>
              <strong>会話が続くようになったら：</strong>相手の話に「それでどうなったの？」と一歩ふみこみ、あなたのことも少し話します。
            </>,
            <>
              <strong>ふたりで話せるようになったら：</strong>「今度、◯◯に行かない？」と小さな約束をひとつ作ってみます。
            </>,
          ]}
        />
        <p>
          どの段階でも、相手が断れる余地を残してください。はっきり断られたときは、照れていると読みかえずに、相手の気持ちを大切にしましょう。
        </p>
      </Section>

      <Section id="ryoomoi" title="両思いが確定しているサインは？">
        <p>両思いを確定できるのは、おたがいの「好き」という言葉だけです。サインがたくさんあっても、気持ちを確かめるまでは「可能性が高い」状態です。</p>
        <p>
          両思いに近いときは、ふたりで会う約束がある、相手からも予定を合わせようとする、連絡が毎日のように続く、といったサインが重なります。ここまで来たら、サインを探すより、気持ちを伝える準備をするほうが前に進めます。
        </p>
      </Section>

      <Section id="horyu" title="告白の返事を保留されたら">
        <p>
          告白の返事を保留されたときは、脈ありの場合も脈なしの場合もあります。真剣に考えたい人もいれば、すぐに断ると悪いと思う人もいるからです。
        </p>
        <p>
          保留のあいだは、返事をせかさず、今までどおりに接するのがいちばんです。「急がなくて大丈夫だよ」と一言伝えると、相手も考えやすくなります。
        </p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の脈あり診断">
        <p>
          この脈あり診断は、中学生や高校生でも使えます。質問は、話しかけ、目が合う、困ったときの声かけなど、学校の毎日で見られることだけにしています。
        </p>
        <p>
          同じクラスや部活で毎日会うことは、それだけでは好意とは別です。休み時間に話しかけてくる、前の話を覚えている、など相手からの働きかけを見てみましょう。
        </p>
        <p>恋の悩みがつらくなったときは、ひとりで抱えずに、信頼できる友達や家族、先生に話してみてください。</p>
      </Section>

      <Section id="mikuji" title="脈あり診断と恋みくじのちがい">
        <p>
          脈あり診断は、相手の行動をふりかえって、今の距離感を整理するためのチェックです。
          <Link href="/" prefetch={false} className={linkCls}>
            恋みくじ
          </Link>
          は、今日の恋の運勢と言葉を受けとる占いです。
        </p>
        <p>
          どちらも、相手の気持ちを言い当てるものではありません。サインを確かめたあとに、今日の恋みくじで背中を押してもらったり、
          <Link href="/aisho" prefetch={false} className={linkCls}>
            ふたりの相性みくじ
          </Link>
          を楽しんだりと、組み合わせて使えます。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="signs" />
    </div>
  );
}
