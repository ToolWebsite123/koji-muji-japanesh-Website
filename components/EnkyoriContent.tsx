import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { DAIDAIKICHI_CHANCE, DAIDAIKICHI_DAILY_LIMIT, KIKKYO_ODDS, REPEAT_DAYS } from "@/lib/draw";
import { KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { organizationNode, organizationRef } from "@/lib/seo";
import FaqList from "./FaqList";
import { Bullets, Section } from "./HomeContent";
import UpdatedDate from "./UpdatedDate";

// /enkyori body (Phase A, expanded 2027-01-02): original writing. The draw
// itself is the same daily 恋みくじ with 遠距離恋愛中 preselected
// (/draw?status=enkyori); no new odds or claims. Every number below renders
// from lib/draw.ts constants, and the FAQ JSON-LD is built from the same
// FAQ array the page shows, so schema and visible text cannot drift.
// The guide angle (会えない日の過ごし方) stays on /worry/enkyori; this page
// is the tool page (cannibalization rule).

const STEPS = [
  "離れて暮らす相手のことを思い浮かべて、このページの上のボタンを押します。",
  "「遠距離恋愛中」が選ばれた状態で開くので、ニックネームなど答えたい項目だけ入れます。答えたくない項目は「ひみつ」のままで大丈夫です。",
  "恋文を開くと、運勢と言葉、解説、今日の次の一歩が表示されます。",
  "気に入った言葉は画像にして残したり、相手に送ったりできます。明日、日本時間の朝4時以降にまた引けます。",
] as const;

const LEVEL_READING: Record<string, string> = {
  daidaikichi: "大安と行事の日だけの特別な追い風。会う約束や電話の約束を進めてみて。",
  daikichi: "気持ちが届きやすい流れ。素直な言葉を短く伝えるのに向いています。",
  chukichi: "少しずつ距離が縮むとき。連絡のペースを整えると安心が増えます。",
  shokichi: "小さなうれしいことが積み重なるとき。写真や短い言葉を送り合ってみて。",
  kichi: "ふだんどおりが一番。無理に連絡を増やさなくて大丈夫です。",
  suekichi: "先で運が開くとき。次に会う日を楽しみに、自分の毎日を大切に。",
  daikyo: "立ち止まって整える合図。言葉はやさしく書かれているので、深呼吸して読んでください。",
};

const FAQ = [
  {
    q: "遠距離恋愛占いは無料ですか？",
    a: "はい、無料です。会員登録やログインもなく、一日ひとつ引けます。日本時間の朝4時に切りかわります。",
  },
  {
    q: "結果は相手の気持ちを教えてくれますか？",
    a: "いいえ。結果はあなたの気持ちを整えるための言葉です。相手の気持ちを断定するものではないので、連絡や約束はふたりで話して決めてください。",
  },
  {
    q: "今日もう恋みくじを引いた場合はどうなりますか？",
    a: "恋みくじは一日ひとつなので、今日の結果がもう一度表示されます。明日、朝4時を過ぎてから新しい言葉を引けます。",
  },
  {
    q: "会えない日がつらいときはどうすればいいですか？",
    a: "寂しさを短い言葉で相手に伝えること、自分の楽しみの時間を大切にすること、次に会う日や小さな約束を作ることが助けになります。つらさが続くときは信頼できる人に話してください。",
  },
  {
    q: "大凶が出たら、遠距離恋愛は終わりですか？",
    a: `終わりではありません。大凶はふだんの日で${KIKKYO_ODDS.normal.daikyo}%出る運勢で、悪いことが起きるという意味ではありません。立ち止まって整える合図として、言葉と次の一歩をやさしく読んでください。`,
  },
  {
    q: "相手と時差がある場所に住んでいます。いつ切りかわりますか？",
    a: "切りかわりは、住んでいる場所にかかわらず日本時間の朝4時です。相手と一緒に引きたいときは、日本時間の朝4時を過ぎたあとに声をかけ合ってみてください。",
  },
  {
    q: "結果を相手に送ることはできますか？",
    a: "できます。結果ページの「LINEで送る」や「Xでポスト」からシェアしたり、ストーリー画像や待ち受け画像を保存して送ったりできます。見られたくない部分があるときは、引く前に「ぼかしモード」をオンにするとニックネームと恋の状況がぼかして表示されます。",
  },
  {
    q: "同じ言葉が続けて出ることはありますか？",
    a: `同じ言葉は${REPEAT_DAYS}日以内に繰り返さないようにしています。毎日少しずつ違う言葉が届くので、会えない日々の気持ちの変化を眺める使い方が向いています。`,
  },
];

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function EnkyoriContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "遠距離恋愛占い",
        url: "https://www.koimikujido-omikujido.com/enkyori",
        inLanguage: "ja",
        dateModified: CONTENT_UPDATED.enkyori,
        author: organizationRef(),
        publisher: organizationRef(),
      },
      organizationNode(),
      {
        "@type": "HowTo",
        name: "遠距離恋愛占いのやり方",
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
      <Section id="yarikata" title="遠距離恋愛占いのやり方：ボタンを押して引くだけ">
        <p>
          やり方は、離れて暮らす相手を思い浮かべてボタンを押すだけです。相手の名前や生年月日を入れる占いではないので、準備はいりません。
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
          引くのは一日ひとつで、同じ言葉は{REPEAT_DAYS}
          日以内に繰り返しません。一度で結論を出すのではなく、会えない日々に毎日ひとつ言葉を受け取る使い方が向いています。
        </p>
      </Section>
      <Section id="kekka" title="結果でわかること：吉凶7種類と割合">
        <p>
          遠距離恋愛占いでは、「遠距離恋愛中」を選んだ状態で一日ひとつの恋みくじを引けます。結果でわかるのは、運勢（大大吉から大凶までの7種類）と、会えない日々に寄りそう言葉、その解説、今日の次の一歩です。言葉は全部で427通りあり、遠距離恋愛中の状況に合わせた言葉と、みんな向けの言葉から選ばれます。運勢の出る割合は次のとおりです。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">吉凶</th>
              <th scope="col">ふだんの日の割合</th>
              <th scope="col">大安の日の割合</th>
              <th scope="col">読み方</th>
            </tr>
          </thead>
          <tbody>
            {KIKKYO_ORDER.map((level) => (
              <tr key={level}>
                <th scope="row">{KIKKYO_LABEL[level]}</th>
                <td data-label="ふだんの日の割合">
                  {level === "daidaikichi" ? "大安・行事の日だけ" : `${KIKKYO_ODDS.normal[level]}%`}
                </td>
                <td data-label="大安の日の割合">
                  {level === "daidaikichi" ? "大安・行事の日だけ" : `${KIKKYO_ODDS.taian[level]}%`}
                </td>
                <td data-label="読み方">{LEVEL_READING[level]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          大安の日は大吉が出やすくなり、大大吉は大安と行事の日だけ、1回あたり{Math.round(DAIDAIKICHI_CHANCE * 100)}
          %の確率で、サイト全体で1日{DAIDAIKICHI_DAILY_LIMIT}
          通まで出ます。トップページの
          <Link href="/#minna-no-kekka" prefetch={false} className={linkCls}>
            みんなの今日の結果
          </Link>
          で、今日の集計と大大吉の残り数も見られます。割合のくわしい説明は
          <Link href="/about-mikuji" prefetch={false} className={linkCls}>
            恋ことみくじのしくみ
          </Link>
          にまとめました。
        </p>
        <Bullets
          items={[
            "良い運勢の日は、電話の約束や会う日の相談など、小さな一歩の後押しに使う。",
            "控えめな運勢の日は、返信の速さで気持ちを決めつけず、数日の流れで見る日にする。",
            "どちらの日も、結果だけで連絡や約束を決めない。大切なことはふたりで話して決める。",
          ]}
        />
      </Section>
      <Section id="tsuzukeru" title="遠距離恋愛を続ける小さなコツ">
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">場面</th>
              <th scope="col">小さなコツ</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["連絡のペース", "毎日短く、週に一度ゆっくり電話など、ふたりで無理のない形を決める"],
              ["返信が遅い日", "一日の速さで気持ちを決めつけず、数日の流れで見る"],
              ["寂しい夜", "責める言い方ではなく「今日はちょっと寂しい」と短く伝える"],
              ["会えない期間", "次に会う日や、同じ映画を見るなどの小さな約束を作る"],
              ["自分の毎日", "友だち・趣味・勉強の時間を大切にし、明るい話を増やす"],
              ["忙しい時期", "「今週は短めでごめんね」と先に伝えて、待つほうの不安を減らす"],
              ["けんかしたとき", "文字だけで長く続けず、落ち着いてから声で話す時間を作る"],
            ].map(([scene, tip]) => (
              <tr key={scene}>
                <th scope="row">{scene}</th>
                <td data-label="小さなコツ">{tip}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          もっと読みたいときは、
          <Link href="/worry/enkyori" prefetch={false} className={linkCls}>
            遠距離恋愛中のあなたへ（恋の悩みガイド）
          </Link>
          に、会えない日の過ごし方をまとめました。ふたりの相性を見たいときは
          <Link href="/aisho" prefetch={false} className={linkCls}>
            ふたり相性みくじ
          </Link>
          もどうぞ。
        </p>
      </Section>
      <Section id="tsutaekata" title="すれ違いを減らす伝え方の例">
        <p>
          離れていると、声の調子や表情が見えない分、短い文字が冷たく感じられることがあります。気持ちを伝える前に、責める言い方になっていないか確かめるだけでも、すれ違いは減らせます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">伝えたいこと</th>
              <th scope="col">やさしい言い方の例</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["寂しい", "「今日はちょっと寂しいな。寝る前に少しだけ話せる？」"],
              ["返信がほしい", "「忙しいと思うけど、落ち着いたら一言だけほしいな」"],
              ["会いたい", "「次に会える日を決めたいな。来月はどう？」"],
              ["不安になった", "「考えすぎかもしれないけど、声が聞けたら安心するな」"],
              ["ありがとう", "「離れてても、毎日言葉をくれてありがとう」"],
            ].map(([feeling, example]) => (
              <tr key={feeling}>
                <th scope="row">{feeling}</th>
                <td data-label="やさしい言い方の例">{example}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          例はそのまま使わなくて大丈夫です。大切なのは、相手を責める形ではなく、自分の気持ちとして短く伝えることです。返事を急がせないことも、長く続けるコツのひとつです。
        </p>
      </Section>
      <Section id="hoka" title="ほかの占い・読みものとの使い分け">
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">気になること</th>
              <th scope="col">向いているページ</th>
              <th scope="col">わかること</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">会えない日の気持ちを整えたい</th>
              <td data-label="向いているページ">このページ（遠距離恋愛占い）</td>
              <td data-label="わかること">一日ひとつの運勢と言葉、解説、次の一歩</td>
            </tr>
            <tr>
              <th scope="row">会えない日の過ごし方を読みたい</th>
              <td data-label="向いているページ">
                <Link href="/worry/enkyori" prefetch={false} className={linkCls}>
                  遠距離恋愛中のあなたへ
                </Link>
              </td>
              <td data-label="わかること">連絡のペースや次に会う日までの楽しみ方の読みもの</td>
            </tr>
            <tr>
              <th scope="row">ふたりの相性を見たい</th>
              <td data-label="向いているページ">
                <Link href="/aisho" prefetch={false} className={linkCls}>
                  ふたり相性みくじ
                </Link>
              </td>
              <td data-label="わかること">ふたりのニックネームで見る今日の相性</td>
            </tr>
            <tr>
              <th scope="row">願いごとを書いて飾りたい</th>
              <td data-label="向いているページ">
                <Link href="/ema" prefetch={false} className={linkCls}>
                  恋の絵馬
                </Link>
              </td>
              <td data-label="わかること">名前を出さずに書ける絵馬壁（確認後に公開）</td>
            </tr>
          </tbody>
        </table>
      </Section>
      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="enkyori" />
    </div>
  );
}
