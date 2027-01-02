import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { DAIDAIKICHI_CHANCE, DAIDAIKICHI_DAILY_LIMIT, KIKKYO_ODDS } from "@/lib/draw";
import { KIKKYO_LABEL, type Kikkyo } from "@/lib/kikkyo";
import { LOVE_STATUSES } from "@/lib/profile";
import { organizationNode, organizationRef } from "@/lib/seo";
import FaqList from "./FaqList";
import ContentImage from "./ContentImage";
import EveryoneStats from "./EveryoneStats";
import GuideSteps from "./GuideSteps";
import { NEWS } from "@/lib/news";

// Home page body supplied by the owner (2026-12-18), checked against the code:
// odds and the daily 大大吉 cap come from lib/draw.ts, the 17 statuses from
// lib/profile.ts, so the published numbers cannot drift from the draw itself.
// Data-storage wording follows app/(legal)/privacy (what the server really keeps).

const STEPS = [
  {
    name: "ボタンを押す",
    text: "上の『恋みくじをひく』ボタンを押します。",
  },
  {
    name: "ニックネームと恋の状況を選ぶ",
    text: "本名は不要です。答えたくない項目は「ひみつ」のままで引けます。",
  },
  {
    name: "恋文を開いて言葉を読む",
    text: "運勢、言葉、解説、次の一歩が表示されます。気に入った言葉は画像にして残せます。",
  },
] as const;

const FAQ = [
  {
    q: "無料で使えますか？",
    a: "はい、無料です。会員登録やログインもなく、お金を払うと見られる結果もありません。",
  },
  {
    q: "明日も引けますか？",
    a: "はい、毎日引けます。日本時間の朝4時に切りかわるので、日付が変わってすぐではなく、朝4時以降に新しい結果を引けます。",
  },
  {
    q: "おみくじを2回引くとどうなりますか？",
    a: "神社のおみくじを何回引くかに決まりはありませんが、気に入らない結果を引き直すのは控えるのがよいとされています。恋ことみくじは1日1回なので、同じ日に開くと最初の結果がもう一度表示されます。",
  },
  {
    q: "恋みくじにはどんな種類がありますか？",
    a: "運勢は大大吉、大吉、中吉、小吉、吉、末吉、大凶の7種類です。言葉は427通りあり、17の恋の状況に合わせて選ばれます。",
  },
  {
    q: "言葉の意味が分からないときは？",
    a: "結果の画面にある「この言葉の意味」で、言葉の受け取り方を説明しています。言葉一覧のページでも、同じ解説と次の一歩を読めます。",
  },
  {
    q: "結果どおりに連絡してもいいですか？",
    a: "結果は行動のヒントで、決めるのはあなたです。「連絡してみよう」と出ても気が進まないときは、自分の気持ちを優先してください。",
  },
  {
    q: "大凶が続くのは悪いことですか？",
    a: `大凶はふだんの日で${KIKKYO_ODDS.normal.daikyo}%なので、続くこともあります。恋が終わるという意味ではないので、結果より自分の気持ちと体を大切にしてください。`,
  },
  {
    q: "恋の状況によって運勢は変わりますか？",
    a: "変わりません。運勢の確率はどの状況でも同じで、選んだ恋の状況で変わるのは、届く言葉と次の一歩です。",
  },
  {
    q: "大安の日は大吉しか出ませんか？",
    a: `大吉は${KIKKYO_ODDS.taian.daikichi}%に上がりますが、ほかの運勢も出ます。大凶も${KIKKYO_ODDS.taian.daikyo}%の確率で出ます。`,
  },
  {
    q: "結果をSNSにシェアしてもいいですか？",
    a: "はい、結果ページからシェア画像をLINEやXに送れます。スクリーンショットを撮るときは、ぼかしモードをオンにすると、ニックネームと恋の状況がぼかされます。",
  },
  {
    q: "アプリをダウンロードする必要はありますか？",
    a: "ありません。スマホやパソコンのブラウザでそのまま使えます。ホーム画面に追加すれば、アプリのように1タップで開けます。",
  },
  {
    q: "入力した内容は誰かに見られますか？",
    a: "恋日記や履歴は端末の中だけに保存されます。結果ページは、そのURLを知っている人なら見ることができるので、ニックネームや恋の状況を見られたくないときは、引く前にぼかしモードをオンにしてください。サーバーには、ニックネーム、敬称、恋の状況、ぼかしモードの設定、結果と日付、匿名IDを記録します。",
  },
] as const;

const ODDS_ROWS: { level: Exclude<Kikkyo, "daidaikichi">; reading: string }[] = [
  { level: "daikichi", reading: "迷っていた一歩を出してよい日" },
  { level: "chukichi", reading: "急がず、少しずつ距離を縮める日" },
  { level: "shokichi", reading: "いつもの会話や気づかいが効く日" },
  { level: "kichi", reading: "無理に動かず、ふだんどおりがいちばんの日" },
  { level: "suekichi", reading: "結果より少し先を見て、種をまく日" },
  { level: "daikyo", reading: "立ち止まって、自分を整える日" },
];

const STATUS_GROUPS: { group: string; ids: string[] }[] = [
  { group: "片思い", ids: ["kataomoi", "kininaru", "ryouomoi-kamo"] },
  { group: "告白・連絡", ids: ["kokuhaku-mayoi", "kokuhaku-henji", "henshin-machi", "kidoku-through", "midoku-through"] },
  { group: "交際中", ids: ["tsukiai-hajime", "koukaichu", "kentaiki", "kenka", "enkyori"] },
  { group: "別れのあと", ids: ["shitsuren", "fukuen", "wasurerarenai"] },
  { group: "これから", ids: ["deai"] },
];

const statusLabel = (id: string) => LOVE_STATUSES.find((s) => s.id === id)?.label ?? id;

const TOOLS = [
  { href: "/aisho", name: "ふたり相性みくじ", text: "ふたりのニックネーム（生年月日は任意）で、今日の相性を占う相性占いです。" },
  { href: "/signs", name: "脈ありサインチェック", text: "10個の質問に答えて、気になる人との恋の空気をたしかめます。" },
  { href: "/love-type", name: "恋愛タイプ診断", text: "12問の質問から、あなたの恋のかたちを8タイプで見ます。" },
  { href: "/shinnen", name: "新年恋みくじ", text: "一年の恋を見わたす、年に一度だけのみくじです。" },
  { href: "/print", name: "印刷できる恋みくじ", text: "文化祭やイベント用に、A4用紙1枚に9枚の紙のみくじを作れます。切って二つ折りにするだけで使えます。" },
  { href: "/soulmate", name: "ソウルメイト診断", text: "ニックネームと誕生日で、ふたりのソウルメイト度を楽しく。" },
  { href: "/kataomoi", name: "片思い占い", text: "片思い中で引く恋みくじ。今日の言葉と次の一歩が届きます。" },
  { href: "/fukuen", name: "復縁占い", text: "復縁したいで引く恋みくじ。今日の言葉と次の一歩が届きます。" },
  { href: "/enkyori", name: "遠距離恋愛占い", text: "遠距離恋愛中で引く恋みくじ。会えない日の言葉と次の一歩が届きます。" },
  { href: "/ketsueki", name: "血液型相性", text: "ふたりの血液型を選ぶだけ。全10ペアの相性の読みもの。" },
  { href: "/season", name: "季節の恋みくじ", text: "さくら・七夕・ハロウィン・クリスマス・バレンタインだけの、特別なデザインの恋みくじ。" },
  { href: "/worry", name: "恋の悩みガイド", text: "いまの恋の状況に合わせた読みものと、やさしい小さな一歩をまとめました。" },
] as const;

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="content-h2">
        <span aria-hidden="true" className="content-h2-bar" />
        {title}
      </h2>
      <div className="content-body">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item, i) => (
        <li key={i} className={`bullet-card ${items.length % 2 === 1 && i === items.length - 1 ? "md:col-span-2" : ""} ${items.length % 3 === 2 && i === items.length - 1 ? "xl:col-span-2" : items.length % 3 === 1 && i === items.length - 1 ? "xl:col-span-3" : "xl:col-span-1"}`}>
          <span aria-hidden="true" className="bullet-diamond" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function HomeContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.koimikujido-omikujido.com/#website",
        url: "https://www.koimikujido-omikujido.com/",
        name: "恋ことみくじ",
        inLanguage: "ja",
        publisher: organizationRef(),
      },
      organizationNode(),
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["home"],
        "@id": "https://www.koimikujido-omikujido.com/#app",
        name: "恋ことみくじ",
        url: "https://www.koimikujido-omikujido.com/",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description:
          "無料で一日ひとつ引ける恋みくじ。いまの恋の状況に合わせた言葉と解説、次の一歩が届きます。大安の日は大吉が出やすく、会員登録なしでスマホから今日の恋みくじを引けます。",
      },
      {
        "@type": "HowTo",
        name: "恋みくじの引き方",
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
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-12 px-4 pb-10 pt-8 md:px-8">
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="koimikuji-toha" title="恋みくじとは？">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p>
          恋みくじ（こいみくじ）とは、恋愛運だけに絞って占うおみくじのことです。ふつうのおみくじが仕事や健康などの運勢をまとめて占うのに対し、こちらは「相手との距離」「連絡のタイミング」など恋の話だけを扱います。
        </p>
        <p>神社で引く紙の恋おみくじと、スマホで引くオンライン版の違いは次のとおりです。</p>
          </div>
          <ContentImage src="/images/content/home.webp" alt="封蝋の付いた恋文をくわえて、桜と星空の中を飛ぶことりのイラスト" caption="ことりが運ぶ、今日の恋文" />
        </div>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">くらべる点</th>
              <th scope="col">神社の恋おみくじ</th>
              <th scope="col">恋ことみくじ（オンライン）</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["引ける場所", "その神社の境内", "スマホ・パソコンのどこからでも"],
              ["費用", "1回数百円ほどの初穂料", "無料"],
              ["内容", "運勢と恋の歌、短い助言", "運勢、言葉、解説、次の一歩、ラッキーアクション"],
              ["状況に合わせるか", "合わせない", "17の恋の状況に合わせて言葉を選ぶ"],
              ["結果を残す", "紙を持ち帰るか結ぶ", "履歴と図鑑に自動で残る"],
            ].map(([point, shrine, online]) => (
              <tr key={point}>
                <th scope="row">{point}</th>
                <td data-label="神社の恋おみくじ">{shrine}</td>
                <td data-label="恋ことみくじ（オンライン）">{online}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>オンライン版は、神社に行けない日でも「今日の気持ち」を整える小さなきっかけになります。</p>
      </Section>

      <Section id="tokuchou" title="恋ことみくじの特徴">
        <p>恋ことみくじは、引いたあとに「どう動けばいいか」まで分かる恋愛おみくじです。おもな特徴は7つあります。</p>
        <Bullets
          items={[
            <>
              <strong>ぜんぶ無料で会員登録なし：</strong>有料プランやお金を払うと見られる結果はありません。
            </>,
            <>
              <strong>17の恋の状況に合わせた言葉：</strong>片思い中、既読スルー中、遠距離恋愛中、復縁したいなど、選んだ状況に合う言葉を選びます。
            </>,
            <>
              <strong>解説と次の一歩つき：</strong>言葉の意味をやさしく説明し、今日できる小さな行動を1つ添えます。
            </>,
            <>
              <strong>大安の日は大吉が出やすい：</strong>六曜の「大安」の日は、大吉の割合が{KIKKYO_ODDS.taian.daikichi}%になります。
            </>,
            <>
              <strong>履歴・図鑑・日記は自分の端末だけ（バックアップコードを作った場合を除きます）：</strong>履歴、図鑑、恋日記は、あなたのスマホの中にだけ保存されます（バックアップコードを作った場合を除きます）。
            </>,
            <>
              <strong>結果を画像にできる：</strong>LINEやXで送れるシェア画像と、スマホの待ち受け画像を作れます。
            </>,
            <>
              <strong>ぼかしモードで安心：</strong>引く前にオンにすると、結果画面でニックネームと恋の状況がぼかされます。スクリーンショットを人に見られても安心です。
            </>,
          ]}
        />
      </Section>

      <Section id="hikikata" title="引き方（3ステップ）">
        <p>引くのにかかる時間は30秒ほどです。</p>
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
        <p>人に画面を見られたくないときは「ぼかしモード」をオンにすると、ニックネームと恋の状況がぼかされます。</p>
        <GuideSteps slug="home-draw" />
      </Section>

      <Section id="unsei" title="運勢の種類と出る確率">
        <p>
          恋ことみくじの運勢は、大大吉、大吉、中吉、小吉、吉、末吉、大凶の7種類です。いちばん出やすいのは大吉で、大凶はふだんの日で{KIKKYO_ODDS.normal.daikyo}%です。
        </p>
        <div className="table-scroll">
          <table className="content-table">
            <thead>
              <tr>
                <th scope="col">運勢</th>
                <th scope="col">ふだんの日</th>
                <th scope="col">大安の日</th>
                <th scope="col">恋愛での読み方</th>
              </tr>
            </thead>
            <tbody>
              {ODDS_ROWS.map(({ level, reading }) => (
                <tr key={level}>
                  <th scope="row">{KIKKYO_LABEL[level]}</th>
                  <td data-label="ふだんの日">{KIKKYO_ODDS.normal[level]}%</td>
                  <td data-label="大安の日">{KIKKYO_ODDS.taian[level]}%</td>
                  <td data-label="恋愛での読み方">{reading}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>おみくじの順番は神社によって少しちがい、「吉」が「中吉」より上のところもあります。恋ことみくじでは、上の表の順番で考えます。</p>
        <p>
          「大大吉」は、上の表とは別に決まる、とくべつな運勢です。大安の日と、元日、バレンタインデー、ホワイトデー、七夕、クリスマスイブ、クリスマスにだけ、引くたびに
          {Math.round(DAIDAIKICHI_CHANCE * 100)}%の確率で出ます。出たときは、表で決まった結果と入れかわります。ただし、サイト全体でその日に
          {DAIDAIKICHI_DAILY_LIMIT}回出たら、その日はもう出ません。
        </p>
      </Section>

      <Section id="yomikata" title="結果の読み方">
        <p>結果は、運勢の文字よりも「言葉」と「次の一歩」を読むのがコツです。結果の画面には次の項目が出ます。</p>
        <Bullets
          items={[
            <>
              <strong>運勢：</strong>今日の恋の流れの大きさです。
            </>,
            <>
              <strong>言葉：</strong>あなたの恋の状況に合わせて選ばれた、短いメッセージです。
            </>,
            <>
              <strong>この言葉の意味（解説）：</strong>言葉をどう受け取ればいいかを、やさしく説明します。
            </>,
            <>
              <strong>次の一歩：</strong>今日できる小さな行動を1つだけ提案します。
            </>,
            <>
              <strong>ラッキーアクション・カラー・タイム：</strong>気持ちを切りかえるための小さなヒントです。
            </>,
          ]}
        />
        <p>
          毎日の結果は履歴と図鑑に残り、その日の気持ちは恋日記にメモできます。何日か続けると「動いた日は前向きな言葉が多い」など、自分の恋の流れが見えてきます。
        </p>
        <p>
          言葉が自分の考えとちがうと感じたら、無理に従う必要はありません。「なぜ違うと感じたのか」を考えることも、自分の本当の気持ちを知る手がかりになります。
        </p>
      </Section>

      <Section id="ataru" title="恋みくじは当たる？">
        <p>恋みくじは、未来を決める予言ではありません。言葉を読んで「今の自分に当てはまる」と感じた部分を、行動のヒントにするものです。</p>
        <p>
          「当たった」と感じやすいのは、言葉が自分の気持ちを言葉にしてくれたときです。昨日は大吉で今日は大凶のように結果が変わっても、それは恋が悪くなったという意味ではなく、その日の流れが変わったというだけです。
        </p>
        <p>言葉はすべて、恋ことみくじのために用意したオリジナルです。サイトの中でAIが文章を作ることはなく、入力した内容をAIに送ることもありません。</p>
      </Section>

      <Section id="daikyou" title="大凶が出たときは">
        <p>大凶は「悪いことが起きる」という意味ではありません。恋ことみくじでは、大凶が出たときに「おまもりの言葉」と、ここから上がっていくための次の一歩を届けます。</p>
        <p>
          大凶なのに言葉がやさしいと感じることもあります。運勢は流れの大きさを、言葉はあなたの状況への助言を表しているので、大凶の日ほど言葉と次の一歩を読んでください。
        </p>
        <p>
          大凶の日は、連絡や告白など大きく動くことより、睡眠や身だしなみなど自分を整えることに時間を使うのがおすすめです。悪い結果が続いて不安なときは、結果をいったん忘れて、信頼できる人に話を聞いてもらってください。
        </p>
      </Section>

      <Section id="nankai" title="恋みくじは1日何回引ける？">
        <p>恋ことみくじは1日1回で、日本時間の朝4時に新しい日に切りかわります。同じ日にもう一度開いても、その日の結果がそのまま表示されます。</p>
        <p>
          1日1回にしているのは、大吉が出るまで引き直すと、言葉の意味が薄れてしまうからです。引く時間に決まりはなく、朝に引いてその日の行動の目安にする人も、夜に引いて一日をふり返る人もいます。神社のおみくじにも引く回数の決まりはありませんが、結果が気に入らないからと引き直すのは控えたほうがよいとされています。
        </p>
      </Section>

      <Section id="joukyou" title="恋の状況別に選べる17のテーマ">
        <p>引くときに選べる恋の状況は17種類です。状況を選ぶほど、今のあなたに近い言葉が届きます。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">グループ</th>
              <th scope="col">選べる恋の状況</th>
            </tr>
          </thead>
          <tbody>
            {STATUS_GROUPS.map(({ group, ids }) => (
              <tr key={group}>
                <th scope="row">{group}</th>
                <td data-label="選べる恋の状況">{ids.map(statusLabel).join("、")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="ichiran" title="言葉一覧と画像">
        <p>
          恋ことみくじには、2026年12月時点で427通りの言葉があります。すべての言葉は、意味と次の一歩つきで
          <Link href="/kotoba" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            恋みくじの言葉一覧
          </Link>
          から読めます。
        </p>
        <p>引いた言葉は「図鑑」に自動で集まります。お気に入りの言葉は、ストーリー用のシェア画像や、スマホの待ち受け画像としてダウンロードできます。</p>
      </Section>

      <Section id="taian" title="大安の日に引くなら">
        <p>
          大安は、六曜のなかでいちばん縁起がよいとされる日です。恋ことみくじでは、大安の日に大吉の割合が{KIKKYO_ODDS.normal.daikichi}%から
          {KIKKYO_ODDS.taian.daikichi}%に上がります。
        </p>
        <p>
          告白やデートの日を決めたいときは、次の大安を
          <Link href="/calendar" prefetch={false} className="inline-flex min-h-6 items-center font-bold text-primary-text underline underline-offset-4">
            大安・六曜カレンダー
          </Link>
          で確かめてから引くと、気持ちの準備がしやすくなります。
        </p>
      </Section>

      <Section id="tools" title="一緒に使える無料の占い・診断">
        <p>恋ことみくじでは、ほかにも無料の占いと診断を用意しています。どれも会員登録なしで使えます。</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {TOOLS.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                prefetch={false}
                className="flex h-full flex-col gap-1 rounded-card border border-line bg-surface p-4 leading-7 transition-colors hover:bg-soft"
              >
                <span className="flex items-start justify-between gap-2 font-bold text-primary-text">
                  {t.name}
                  <span aria-hidden="true" className="shrink-0 text-muted">→</span>
                </span>
                <span className="text-sm text-muted">{t.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="anshin" title="安心して使うために">
        <p>おみくじは、気持ちがゆれているときに引くものだからこそ、安全に使えることを大切にしています。</p>
        <Bullets
          items={[
            "履歴、図鑑、恋日記、相性みくじの名前と生年月日は、あなたの端末（ブラウザ）の中にだけ保存されます（バックアップコードを作った場合を除きます）。",
            "サーバーに記録するのは、ニックネーム、敬称、恋の状況、ぼかしモードの設定、ひいた結果と日付、匿名IDです。性別や年代、相手との関係は保存しません。",
            "1日1回を守るために、名前やメールアドレスと結びつかない匿名IDと、その日の結果をCookieに記録します。これらのCookieを広告や行動の追跡には使いません。",
            "開運グッズの販売や有料の鑑定はしません。お問い合わせへの返信以外に、運営者から個別に連絡することもありません。",
            "結果は楽しむためのもので、未来を約束するものではありません。",
          ]}
        />
      </Section>

      <EveryoneStats />

      <Section id="oshirase" title="お知らせ">
        <ul className="flex flex-col gap-2">
          {NEWS.slice(0, 3).map((n) => (
            <li key={n.date + n.title} className="flex flex-wrap items-baseline gap-x-3 text-sm">
              <time dateTime={n.date} className="shrink-0 tabular-nums text-muted">{n.date.replaceAll("-", "/")}</time>
              {n.href ? (
                <Link href={n.href} prefetch={false} className="font-bold text-primary-text underline underline-offset-4">{n.title}</Link>
              ) : (
                <span className="font-bold">{n.title}</span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm">
          <Link href="/news" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">お知らせ一覧を見る</Link>
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="home" />
    </div>
  );
}
