import Link from "next/link";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { PRINT_DEFAULT, PRINT_MAX, PRINT_MIN, PRINT_WEIGHTS, SLIPS_PER_PAGE } from "@/lib/print";
import { Bullets, Section } from "./HomeContent";

// /print page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: 10-100 slips (default
// 30), 9 per A4 portrait page (3x3), cut line + fold line on every slip,
// level mix from PRINT_WEIGHTS (mostly good luck, 大凶 8%), each slip a
// different message while possible, seed in the URL so the same link prints
// the same set, print dialog doubles as PDF save, free for school/events
// (no selling). Counts and weights render from lib/print.ts. The whole body
// is print:hidden so printed output stays sheets only.

const STEPS = [
  `枚数（${PRINT_MIN}〜${PRINT_MAX}枚）を入れて「この枚数でつくる」を押します。`,
  "印刷プレビューで、枚数とA4のページ数を確認します。",
  "「印刷する・PDFに保存」を押して、A4用紙に印刷します。",
  "切り取り線で切って、折り線で内側に二つ折りにします。",
] as const;

const COUNT_ROWS = [PRINT_MIN, PRINT_DEFAULT, PRINT_MAX] as const;

const LEVEL_READING: Record<string, string> = {
  daidaikichi: "特別な追い風。迷っていた一歩を出してみて。",
  daikichi: "流れの良いとき。素直な言葉が届きやすい時期です。",
  chukichi: "急がず少しずつ距離を縮めるとき。会話を重ねてみて。",
  shokichi: "小さな幸運が積み重なるとき。気づかいが効きます。",
  kichi: "ふだんどおりが一番。無理に動かなくて大丈夫。",
  suekichi: "先で運が開くとき。焦らず種をまく時期です。",
  daikyo: "立ち止まって整える合図。言葉はやさしく書かれています。",
};

const FAQ = [
  {
    q: "おみくじ手作りは無料ですか？登録は必要ですか？",
    a: "無料で、登録もログインも必要ありません。枚数を入れるだけで作れます。",
  },
  {
    q: "何枚まで作れますか？",
    a: `${PRINT_MIN}〜${PRINT_MAX}枚まで作れます。A4用紙1枚に${SLIPS_PER_PAGE}枚並ぶので、${PRINT_MAX}枚ならA4が12ページです。`,
  },
  {
    q: "PDFで保存できますか？",
    a: "できます。「印刷する・PDFに保存」を押して、印刷先でPDF保存を選んでください。ファイルのダウンロード配布ではありません。",
  },
  {
    q: "言葉は自分で書きかえられますか？",
    a: "書きかえはできません。言葉は恋ことみくじの恋みくじから選ばれます。「別の言葉にする」で入れかえられます。",
  },
  {
    q: "大凶は出ますか？",
    a: "出ます。目安の割合は8%で、言葉と次の一歩はやさしく書かれています。遊びの目安として読んでください。",
  },
  {
    q: "同じ言葉が重なりますか？",
    a: "できるだけ重ならないように選ばれます。100枚作っても、言葉はすべて違うものになります。",
  },
  {
    q: "文化祭で使ってもいいですか？売ってもいいですか？",
    a: "学校やイベントでは自由に使ってください。販売はご遠慮ください。",
  },
  {
    q: "同じセットをもう一度印刷できますか？",
    a: "できます。作ったあとのアドレスには枚数と合言葉の番号が入るので、そのリンクを開くとまったく同じセットが出ます。",
  },
] as const;

const DESCRIPTION =
  "おみくじ手作りは、文化祭やイベント用の恋みくじを10〜100枚、A4に9枚ずつ無料で印刷できるテンプレートです。切り取り線と折り線つき、登録不要でPDF保存もできます。";

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function PrintContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://koimikujido.com/print#app",
        name: "おみくじ手作り（印刷できる恋みくじ）",
        url: "https://koimikujido.com/print",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description: DESCRIPTION,
        isPartOf: { "@id": "https://koimikujido.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://koimikujido.com/" },
          { "@type": "ListItem", position: 2, name: "おみくじ手作り", item: "https://koimikujido.com/print" },
        ],
      },
      {
        "@type": "HowTo",
        name: "おみくじ手作りのやり方",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "印刷できる恋みくじの吉凶7種類と目安の割合",
        itemListElement: PRINT_WEIGHTS.map(([level, weight], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: KIKKYO_LABEL[level],
          description: `目安の割合${weight}%`,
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
    <div className="flex flex-col gap-12 pb-10 pt-4 print:hidden">
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="yarikata" title="おみくじ手作りのやり方：枚数を選んで印刷するだけ">
        <p>やり方は、枚数を選んで印刷して、切って折るだけです。文例を考えたり、枠を描いたりする準備はいりません。</p>
        <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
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
          言葉が気に入らないときは「別の言葉にする」を押すと、同じ枚数のまま言葉が入れかわります。おみくじ印刷の前にプレビューで確かめられるので、試し刷りの無駄も減らせます。
        </p>
      </Section>

      <Section id="maisuu" title="枚数とA4用紙の目安">
        <p>
          枚数は{PRINT_MIN}〜{PRINT_MAX}枚まで選べます。A4用紙1枚に{SLIPS_PER_PAGE}枚（縦3列×横3列）並ぶので、必要な用紙は次のとおりです。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">作る枚数</th>
              <th scope="col">A4用紙</th>
              <th scope="col">向いている場面</th>
            </tr>
          </thead>
          <tbody>
            {COUNT_ROWS.map((n) => (
              <tr key={n}>
                <th scope="row">
                  {n}枚{n === PRINT_DEFAULT ? "（最初に出る枚数）" : ""}
                </th>
                <td data-label="A4用紙">{Math.ceil(n / SLIPS_PER_PAGE)}ページ</td>
                <td data-label="向いている場面">
                  {n === PRINT_MIN
                    ? "友達同士や家族で試すとき"
                    : n === PRINT_DEFAULT
                      ? "クラスの小さな催しや、まず試したいとき"
                      : "文化祭のブースやイベントで配るとき"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          {PRINT_MAX}枚より多く必要なときは、同じリンクをもう一度印刷するか、「別の言葉にする」で新しいセットを作ってください。何回でも無料で印刷できます。
        </p>
      </Section>

      <Section id="kekka" title="中身と吉凶7種類の割合">
        <p>1枚の中身は、吉凶と恋の言葉、次の一歩です。吉凶は7種類で、イベントで盛り上がるように良い運勢が多めになっています。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">吉凶</th>
              <th scope="col">目安の割合</th>
              <th scope="col">読み方</th>
            </tr>
          </thead>
          <tbody>
            {PRINT_WEIGHTS.map(([level, weight]) => (
              <tr key={level}>
                <th scope="row">{KIKKYO_LABEL[level]}</th>
                <td data-label="目安の割合">{weight}%</td>
                <td data-label="読み方">{LEVEL_READING[level]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          割合は選ばれ方の目安で、作ったセットの中の枚数がちょうどこの通りになるわけではありません。言葉はできるだけ重ならないように選ばれるので、{PRINT_MAX}枚作っても言葉はすべて違うものになります。
        </p>
      </Section>

      <Section id="kirikata" title="切り方と折り方">
        <p>切り方は、破線の切り取り線にそって切るだけです。1枚ずつ切り離したら、点線の折り線で内側に二つ折りにしてください。</p>
        <Bullets
          items={[
            "折ると吉凶と言葉が内側に隠れ、外側には「恋みくじ」の表紙だけが見えます。",
            "折り方は全員分でそろえると、引く前に中身が分かりにくくなります。",
            "切るときははさみの扱いに気をつけて、線の少し内側を切るときれいに仕上がります。",
          ]}
        />
        <p>折ったみくじは、箱やかごに入れてよく混ぜてから置いてください。同じ運勢が続かないように、混ぜるのがコツです。</p>
      </Section>

      <Section id="bunkasai" title="文化祭・イベントでの使い方">
        <p>
          文化祭おみくじとして使うときは、来場者の見込みより少し多めに作るのが安心です。足りなくなっても、その場で同じリンクから追加で印刷できます。
        </p>
        <Bullets
          items={[
            "ブースでは「恋みくじ」と大きく書いて、引く場所がすぐ分かるようにする。",
            "大凶が出た人には、言葉と次の一歩を読むように声をかける。",
            "余った分は次回の催し用に取っておくか、紙のリサイクルに出す。",
          ]}
        />
        <p>印刷したものは学校やイベントで自由に使ってください。販売はご遠慮ください。</p>
        <p>
          文化祭では、勉強や恋愛などの項目に少し笑える文章を入れると、こどもから高齢者まで楽しみやすくなります。自分で文章を考えるのが大変なときは、このページのテンプレートを印刷するだけでも簡単です。ExcelやWordで一から作らなくても、ブラウザで作ってそのまま印刷できます。
        </p>
      </Section>

      <Section id="template" title="おみくじテンプレートとして使える？">
        <p>
          おみくじテンプレートとして、そのまま印刷して使えます。ただしWordやPDFファイルのダウンロードではなく、ブラウザの印刷画面から印刷するか、PDFに保存する形です。
        </p>
        <p>
          言葉やデザインを自分で書きかえることはできません。そのかわり、文例集から言葉を選んで枠に流し込む作業がいらず、枚数を決めるだけで完成します。
        </p>
        <p>自分たちの言葉で作りたいときは、枠の大きさの参考として使ってください。恋の言葉だけを変えたい場合は「別の言葉にする」で入れかえられます。</p>
      </Section>

      <Section id="toha" title="手作り恋みくじとは？">
        <p>
          おみくじ手作りは、文化祭やイベントで引いてもらう紙の恋みくじを、印刷と切り取りと二つ折りだけで作る方法です。このページの言葉はすべて恋のことについてのオリジナルです。
        </p>
        <p>神社やお寺のおみくじの代わりではありません。願い事や学問など、恋以外の項目は入っていないので、恋の催しに向いています。</p>
        <p>言葉の全文は恋ことみくじの恋みくじから選ばれます。どんな言葉があるかは、言葉一覧で先に読むこともできます。</p>
      </Section>

      <Section id="ataru" title="当たる？大凶が出たらどうする">
        <p>このみくじは、恋の出来事を言い当てるものではありません。遊びの目安で、吉凶が恋の結果を決めることはありません。</p>
        <p>大凶も目安で8%入っていますが、言葉と次の一歩はやさしく書かれています。悪い予言ではなく、立ち止まって整える合図として読んでください。</p>
        <p>引いた人が落ち込んでいたら、吉凶の文字だけでなく言葉の部分を一緒に読んでみてください。当てはまる部分だけを拾って大丈夫です。</p>
      </Section>

      <Section id="same" title="同じ言葉をもう一度印刷できる？">
        <p>できます。作ったあとのアドレスには枚数と合言葉の番号が入るので、そのリンクを開き直すとまったく同じセットが出ます。</p>
        <p>リンクを友達やクラスの仲間に送れば、同じセットを分けて印刷できます。違う言葉のセットがほしいときは「別の言葉にする」を押してください。</p>
        <p>枚数だけを変えたいときは、枚数を入れ直して「この枚数でつくる」を押すと、新しい言葉のセットになります。</p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の使い方">
        <p>中学生や高校生でも、そのまま使えます。入れるのは枚数だけで、名前などの個人情報は聞きません。</p>
        <Bullets
          items={[
            "学校のプリンターを使うときは、先生や担当の人に先に確認する。",
            "はさみで切る作業は、周りに人がいない場所で落ち着いて行う。",
            "結果の吉凶で、自分の恋や相手を決めつけない。",
          ]}
        />
        <p>無料と書いてあっても、印刷やダウンロードで支払いを求めるサイトには注意してください。このページは最後まで無料です。</p>
      </Section>

      <Section id="hoka" title="ほかのみくじとの使い分け">
        <p>
          自分で今日の恋を引くときは
          <Link prefetch={false} href="/" className={linkCls}>
            今日の恋みくじ
          </Link>
          、言葉を先に読みたいときは
          <Link prefetch={false} href="/kotoba" className={linkCls}>
            恋みくじの言葉一覧
          </Link>
          が向いています。一年の恋を見わたす
          <Link prefetch={false} href="/shinnen" className={linkCls}>
            新年恋みくじ
          </Link>
          もあります。
        </p>
        <p>紙で配る、画面で引く、言葉を読む、と目的で使い分けてください。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <div className="grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group rounded-card border border-line bg-surface p-4">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-bold leading-7 [&::-webkit-details-marker]:hidden">
                <span>Q. {q}</span>
                <span aria-hidden="true" className="shrink-0 text-primary-text transition-transform group-open:rotate-45">
                  ＋
                </span>
              </summary>
              <p className="mt-2 leading-7 text-ink/90">{a}</p>
            </details>
          ))}
        </div>
      </Section>
    </div>
  );
}
