import Link from "next/link";
import { AISHO_METHODS } from "@/lib/aisho-methods";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";
import ContentImage from "./ContentImage";

// /aisho page body supplied by the owner (2026-12-20), checked against the code:
// birthdays are optional and device-only (localStorage in AishoApp, never sent),
// season pair + 3 rhythm axes come from lib/aisho.ts, one result per pair per
// fortune day (04:00 JST), share image names are opt-in and birthdays never
// enter the image, and the 「名前と生年月日を消す」 button exists on the result.

const STEPS = [
  {
    name: "ふたりのニックネームを入れる",
    text: "「あなた」と「相手」の欄に、ふだんの呼び名を入れます。",
  },
  {
    name: "生年月日を入れる（任意）",
    text: "入れると、生まれた季節とふたりのリズムも占います。",
  },
  {
    name: "「相性みくじをひく」を押す",
    text: "運勢、ふたりのタイトル、言葉、解説、次の一歩が表示されます。",
  },
] as const;

const FAQ = [
  {
    q: "相性占いは無料ですか？",
    a: "はい、無料です。会員登録やログインもなく、有料の鑑定やお金を払うと見られる結果もありません。",
  },
  {
    q: "片思いの相手との相性も占えますか？",
    a: "占えます。片思いの相手、付き合っている恋人、気になる人、友だちなど、ふたりの関係を問わず使えます。",
  },
  {
    q: "カップルで一緒に占ってもいいですか？",
    a: "はい。ふたりで同じ画面を見ながら引くと、「次の一歩」を一緒に試すきっかけになります。",
  },
  {
    q: "毎日結果が変わるのはなぜですか？",
    a: "今日の日付も組み合わせて占っているからです。同じふたりの結果は1日ひとつで、朝4時に新しくなります。",
  },
  {
    q: "相手の生年月日が分からないときは？",
    a: "空のままで大丈夫です。名前だけでも占えて、分かっている人の生年月日だけを入れることもできます。",
  },
  {
    q: "生まれた時間や性別は必要ですか？",
    a: "いりません。ニックネームと、入れる場合は生年月日だけで占えます。",
  },
  {
    q: "相性は何％で出ますか？",
    a: "結果には相性％（58〜99％）が目安として出ます。数字だけで決めつけず、今日のふたりに合う言葉と行動のヒントと一緒に見てください。",
  },
  {
    q: "入力した名前や生年月日は誰かに見られますか？",
    a: "見られません。名前と生年月日は端末の中だけに保存され、サーバーには送られません。運営者も見ることはできません。",
  },
] as const;

const RHYTHM_ROWS = [
  ["会話のテンポ", "話す・聞くのバランスが取りやすい日か"],
  ["気持ちの伝え方", "気持ちを言葉にすると届きやすい日か"],
  ["一緒にいる時間", "近くにいるか、ひとりの時間も大切にするか"],
] as const;

const METHOD_ROWS = [
  ["星座占い", "誕生日の星座（12星座）", "星座どうしの気の合い方"],
  ["九星気学", "生まれ年などから出す本命星", "五行の関係（相生・相剋など）で見る相性"],
  ["四柱推命", "生年月日と生まれた時間", "生まれ持った性質の組み合わせ"],
  ["数秘術", "生年月日の数字の合計", "ライフパスナンバーの組み合わせ"],
  ["姓名判断", "名前の画数", "名前の画数どうしの相性"],
  ["ふたり相性みくじ", "ニックネームと生まれた季節、今日の日付", "今日のふたりの流れと、今日できる一歩"],
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function AishoContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["aisho"],
        "@id": "https://www.koimikujido-omikujido.com/aisho#app",
        name: "ふたり相性みくじ",
        url: "https://www.koimikujido-omikujido.com/aisho",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description:
          "相性占い｜ふたりのニックネーム（生年月日は任意）で、今日の恋愛の相性を無料で診断。生まれた季節と会話・気持ち・距離のリズム、解説と次の一歩が届きます。登録不要で、名前と生年月日は端末の外に出ません。",
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "ふたり相性みくじ（相性占い）", item: "https://www.koimikujido-omikujido.com/aisho" },
        ],
      },
      {
        "@type": "HowTo",
        name: "ふたり相性みくじの引き方",
        totalTime: "PT30S",
        step: STEPS.map((s, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: s.name,
          text: s.text,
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

      <Section id="aisho-toha" title="相性占いとは？">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p>相性占いとは、ふたりの生年月日や名前などをもとに、関係の流れや気が合うポイントを読む占いです。恋愛相性だけでなく、友だちや家族との相性を見るものもあります。</p>
        <p>
          ふたり相性みくじは、恋ことみくじの「今日の恋みくじ」をふたり用にしたものです。ふたりの相性を「いい・悪い」で決めつけず、今日のふたりにいちばん合う言葉と、今日できる小さな一歩を届けます。
        </p>
          </div>
          <ContentImage src="/images/content/aisho.webp" alt="桜の枝の上で寄り添う、ピンクと白のふたりのことりのイラスト" caption="ふたりの相性を、ことりが見ます" />
        </div>
      </Section>

      <Section id="seinengappi" title="生年月日でわかる相性">
        <p>
          生年月日を入れると、ふたりの生まれた月から季節を出し、「夏と冬のふたり」のように季節の組み合わせで今日の関係を読みます。たとえば夏生まれと冬生まれのふたりなら、「正反対だからこそ、おたがいの世界が広がっていく」という読み方になり、組み合わせごとに言葉が変わります。
        </p>
        <p>さらに、今日の日付と組み合わせて、ふたりのリズムを3つの目安で表示します。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">ふたりのリズム</th>
              <th scope="col">わかること</th>
            </tr>
          </thead>
          <tbody>
            {RHYTHM_ROWS.map(([name, text]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td data-label="わかること">{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>リズムも相性％も遊びの目安です。数字だけで決めつけず、ふたりの今日の過ごし方のヒントとして使ってください。</p>
      </Section>

      <Section id="namae-dake" title="名前だけでも相性占いできる？">
        <p>できます。生年月日は任意なので、名前（ニックネーム）だけでも今日の相性みくじを引けます。</p>
        <p>本名を入れる必要はありません。ふだん呼んでいるあだ名や、イニシャルだけでも占えます。</p>
      </Section>

      <Section id="chigai" title="ほかの相性診断とのちがい">
        <p>相性を占う方法はいくつもあり、使う情報と分かることがちがいます。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">占いの種類</th>
              <th scope="col">使う情報</th>
              <th scope="col">分かること</th>
            </tr>
          </thead>
          <tbody>
            {METHOD_ROWS.map(([name, info, result]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td data-label="使う情報">{info}</td>
                <td data-label="分かること">{result}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>生まれ持った相性をくわしく調べたいときは九星気学や四柱推命、毎日気軽にふたりの今日を見たいときはふたり相性みくじ、と使い分けるのがおすすめです。</p>
      </Section>

      <Section id="hoka-no-mikata" title="ほかの相性の見方（五行・姓名・九星・数秘）">
        <p>
          恋ことみくじでは、ふたり相性みくじのほかに、4つの見方でも相性の目安%が無料で読めます。どれも登録不要で、入力した名前と生年月日は端末の中だけで使われ、送信も保存もされません。気になる見方を選んでみてください。
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {AISHO_METHODS.map((m) => (
            <li key={m.id} className="rounded-card border border-line bg-surface p-4 leading-7">
              <p>
                <Link href={m.path} prefetch={false} className={linkCls}>
                  {m.name}
                </Link>
                <span className="text-sm text-muted">（使う情報：{m.inputLabel}）</span>
              </p>
              <p className="text-sm leading-7">{m.howItWorks}</p>
            </li>
          ))}
        </ul>
        <p>
          血液型で見たいときは
          <Link href="/ketsueki" prefetch={false} className={linkCls}>
            血液型相性
          </Link>
          も無料で使えます。
        </p>
      </Section>

      <Section id="hikikata" title="ふたり相性みくじの引き方">
        <p>ふたり相性みくじは、次の3ステップで引けます。</p>
        <ol className="grid gap-3 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.name} className="flex items-start gap-4 rounded-card border border-line bg-surface p-4 leading-7">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-display font-extrabold text-primary-text"
              >
                {i + 1}
              </span>
              <p>
                <strong>{s.name}：</strong>
                {s.text}
              </p>
            </li>
          ))}
        </ol>
        <p>同じふたりの結果は1日ひとつで、日本時間の朝4時に新しくなります。別の組み合わせなら、同じ日でも占えます。</p>
      </Section>

      <Section id="mikata" title="結果の見かた">
        <p>結果には次の項目が出ます。いちばん大切なのは「次の一歩」で、今日ふたりの関係を少し前に進める行動を1つだけ提案します。</p>
        <Bullets
          items={[
            <>
              <strong>運勢とタイトル：</strong>「気づかいが届くふたり」のように、今日のふたりをひと言で表します。
            </>,
            <>
              <strong>言葉：</strong>今日のふたりへの短いメッセージです。
            </>,
            <>
              <strong>生まれた季節：</strong>生年月日を入れたときだけ、ふたりの季節の組み合わせを表示します。
            </>,
            <>
              <strong>ふたりのリズム：</strong>生年月日を入れたとき、会話のテンポ、気持ちの伝え方、一緒にいる時間の3つの目安を表示します。
            </>,
            <>
              <strong>解説：</strong>言葉の受け取り方を、やさしく説明します。
            </>,
            <>
              <strong>次の一歩：</strong>「前に相手が話していたことを覚えていると伝える」のような、今日できる行動です。
            </>,
          ]}
        />
        <p>結果はシェア画像にしてLINEやXで送れます。画像にふたりの名前を入れるかは選べて、生年月日は画像に入りません。</p>
      </Section>

      <Section id="ataru" title="相性占いは当たる？">
        <p>
          相性占いは、ふたりの未来を決めるものではありません。同じふたりでも、日によって会話がはずむ日と、すれちがいやすい日があるので、ふたり相性みくじは「今日のふたり」を見ることにしぼっています。
        </p>
        <p>結果は、相手を変えるためではなく、自分の接し方を見直すきっかけとして使うのがいちばん役に立ちます。</p>
      </Section>

      <Section id="warui" title="相性が悪いと出たら">
        <p>相性が悪いと出ても、あきらめる必要はありません。占いで「相性がいい」と出たふたりでもけんかはしますし、「相性が悪い」と出たふたりでも仲よく続く関係はたくさんあります。</p>
        <p>結果がよくない日は、「次の一歩」に書かれた小さな行動だけを試してみてください。相手の気持ちは相手だけのものなので、結果より実際の会話や相手の様子を大切にしてください。</p>
      </Section>

      <Section id="daijoubu" title="生年月日を入れても大丈夫？">
        <p>ふたり相性みくじでは、入力した名前と生年月日は、あなたの端末（ブラウザ）の中だけに保存され、サーバーには送られません。シェア画像にも生年月日は入りません。</p>
        <p>占いのサイトやアプリによっては、入力した情報を保存したり、有料の鑑定に誘導したりするものもあります。生年月日を入れる前に、そのサイトのプライバシーポリシーで保存先を確かめると安心です。</p>
        <p>保存した名前と生年月日は、結果画面の「名前と生年月日を消す」でいつでも消せます。</p>
      </Section>

      <Section id="hoka" title="恋ことみくじのほかの占い">
        <p>
          ふたりの相性のほかに、自分の恋の流れを見たいときは、
          <Link href="/draw" prefetch={false} className={linkCls}>
            今日の恋みくじ
          </Link>
          を引くのがおすすめです。17の恋の状況に合わせた言葉と次の一歩が届きます。
        </p>
        <p>
          告白やデートの日を決めたいときは、
          <Link href="/calendar" prefetch={false} className={`${linkCls} inline-flex min-h-6 items-center`}>
            大安・六曜カレンダー
          </Link>
          で次の大安を確かめてから相性みくじを引くと、気持ちの準備がしやすくなります。
        </p>
        <p>
          相手の気持ちが気になるときは、10個の質問に答える
          <Link href="/signs" prefetch={false} className={linkCls}>
            脈ありサインチェック
          </Link>
          も使えます。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="aisho" />
    </div>
  );
}
