import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { KIKKYO_ODDS } from "@/lib/draw";
import { KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { Bullets, Section } from "./HomeContent";
import ContentImage from "./ContentImage";
import FaqList from "./FaqList";
import FukuenChecklist from "./FukuenChecklist";

// /fukuen page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: the CTA opens
// /draw?status=fukuen so 復縁したい is preselected, one draw per day with
// the 04:00 JST reset, 427 words total, odds render from KIKKYO_ODDS.
// Teen-safe: contact boundaries are stated plainly (blocked, refused or
// unanswered means stop; no repeated contact, no other accounts).

const STEPS = [
  "別れた相手のことを思い浮かべて、このページの上のボタンを押します。",
  "「復縁したい」が選ばれた状態で開くので、ニックネームなど答えたい項目だけ入れます。",
  "恋文を開くと、運勢と言葉、解説、次の一歩が表示されます。",
  "気に入った言葉は画像にして残せます。明日、朝4時以降にまた引けます。",
] as const;

const LEVEL_READING: Record<string, string> = {
  daidaikichi: "大安と行事の日だけの特別な追い風。自分の気持ちを整える日に。",
  daikichi: "流れの良いとき。穏やかな言葉が届きやすい時期です。",
  chukichi: "急がず少しずつ整えるとき。自分の毎日を大切にしてみて。",
  shokichi: "小さな幸運が積み重なるとき。気づかいが効きます。",
  kichi: "ふだんどおりが一番。無理に動かなくて大丈夫。",
  suekichi: "先で運が開くとき。焦らず種をまく時期です。",
  daikyo: "立ち止まって整える合図。言葉はやさしく書かれています。",
};

const FAQ = [
  {
    q: "復縁占いは無料ですか？登録は必要ですか？",
    a: "無料で、登録もログインも必要ありません。ボタンを押して、そのまま引けます。",
  },
  {
    q: "復縁できるかどうか、わかりますか？",
    a: "できるかどうかを言い当てる占いではありません。今日の流れの目安と言葉、次の一歩が届くので、気持ちを整理するきっかけにしてください。",
  },
  {
    q: "元彼の気持ちもわかりますか？",
    a: "相手の気持ちは相手にしかわかりません。この占いは気持ちを言い当てず、あなたの今日の流れと一歩を届けます。",
  },
  {
    q: "一日何回引けますか？",
    a: "一日ひとつです。日本時間の朝4時に切りかわるので、朝4時以降に新しい結果を引けます。同じ日に開くと、最初の結果がもう一度表示されます。",
  },
  {
    q: "大凶が出たら、復縁は終わりですか？",
    a: "終わりではありません。大凶はふだんの日で7%出る運勢で、言葉と次の一歩はやさしく書かれています。立ち止まって整える合図として読んでください。",
  },
  {
    q: "ブロックされているときは、どうしたらいいですか？",
    a: "別のアカウントや友だち経由で連絡するのはやめましょう。ブロックは「今は連絡を取りたくない」という相手の意思です。その意思を尊重して、自分の生活を整える時間にしてください。",
  },
  {
    q: "連絡する日を占いで決めてもいいですか？",
    a: "決めなくて大丈夫です。結果は行動のヒントで、連絡するかどうかは相手の意思とあなたの気持ちで決めてください。断られているときや返事がないときは、連絡を重ねないでください。",
  },
  {
    q: "振り返りチェックで復縁できる可能性はわかりますか？",
    a: "可能性の数字は出しません。別れた理由、たった時間、本当に望むこと、相手の意思を振り返る目安です。答えは送信も保存もされません。はっきりモードをオンにすると、結果の言葉が少しはっきりした言い方になります。",
  },
  {
    q: "中学生や高校生でも使えますか？",
    a: "使えます。入れるのはニックネームだけで、本名や連絡先は聞きません。性別や年代は答えたい場合だけで大丈夫です。つらさが続くときは、信頼できる友だちや家族、身近な大人に気持ちを話してください。",
  },
] as const;

const DESCRIPTION =
  "復縁占いは、「復縁したい」を選んだ状態で一日ひとつ引ける無料の恋みくじです。運勢と言葉、解説、次の一歩が届きます。登録不要で、連絡するか迷う日の目安に使えます。中学生・高校生もそのまま使えます。";

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function FukuenContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["fukuen"],
        "@id": "https://www.koimikujido-omikujido.com/fukuen#app",
        name: "復縁占い（復縁したい日の恋みくじ）",
        url: "https://www.koimikujido-omikujido.com/fukuen",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description: DESCRIPTION,
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "復縁占い", item: "https://www.koimikujido-omikujido.com/fukuen" },
        ],
      },
      {
        "@type": "HowTo",
        name: "復縁占いのやり方",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "復縁占いの吉凶7種類と出る割合",
        itemListElement: KIKKYO_ORDER.map((level, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: KIKKYO_LABEL[level],
          description:
            level === "daidaikichi" ? "大安と行事の日だけ" : `ふだんの日の割合${KIKKYO_ODDS.normal[level]}%`,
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

      <Section id="yarikata" title="復縁占いのやり方：ボタンを押して引くだけ">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
          <p>やり方は、別れた相手を思い浮かべてボタンを押すだけです。相手の名前や生年月日を入れる占いではないので、準備はいりません。</p>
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
          <ContentImage src="/images/content/fukuen.webp" alt="夜明けの桜の下、赤い糸で結ばれて寄り添うふたりのことりのイラスト" caption="離れた糸も、ゆっくり結び直す" />
        </div>
        <p>
          引くのは一日ひとつで、同じ言葉は30日以内に繰り返しません。毎日少しずつ違う言葉が届くので、復縁診断のように一度で結論を出すのではなく、気持ちの変化を眺める使い方が向いています。
        </p>
      </Section>

      <Section id="kekka" title="結果でわかること：吉凶7種類と割合">
        <p>結果でわかるのは、今日の運勢と言葉、その解説、今日できる次の一歩です。運勢は7種類で、出る割合は次のとおりです。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">吉凶</th>
              <th scope="col">ふだんの日の割合</th>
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
                <td data-label="読み方">{LEVEL_READING[level]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          言葉は全部で427通りあり、「復縁したい」を選ぶと、その状況に合わせた言葉と、みんな向けの言葉から選ばれます。大安の日は大吉が出やすくなり、大大吉は大安と行事の日だけ出ます。
        </p>
      </Section>

      <Section id="kanosei" title="復縁の可能性はわかる？占いでわかること・わからないこと">
        <p>復縁できる可能性を数字で言い当てることは、この占いではできません。わかるのは、今日の流れの目安と、気持ちを整理する言葉です。</p>
        <p>
          元彼占いで「可能性○○％」と出るサイトもありますが、相手の気持ちは相手にしかわかりません。だから恋ことみくじは、根拠のない数字ではなく、今日できる小さな一歩を一緒に届けます。
        </p>
        <Bullets
          items={[
            "良い運勢の日は、自分の毎日を整える後押しに使う。",
            "控えめな運勢の日は、相手の反応を数日の流れで見る日にする。",
            "どちらの日も、結果だけで連絡や告白を決めない。",
          ]}
        />
        <p>
          復縁の可能性がないパターンとして語られるのは、相手がはっきり断っている、ブロックされている、連絡を避け続けているような場合です。そのときは占いよりも、相手の意思を尊重することが大切です。この復縁占いは完全無料ですが、タロットや辛口の鑑定ではなく、気持ちを整理するための目安です。
        </p>
      </Section>

      <Section id="shindan" title="復縁診断とのちがい・使い分け">
        <p>復縁診断は質問に答えて状況を数えるもので、このページの占いは一日ひとつの言葉を受け取るものです。気になることに合わせて使い分けてください。</p>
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
              <th scope="row">今日の流れと一歩</th>
              <td data-label="向いているページ">このページ（復縁占い）</td>
              <td data-label="わかること">運勢と言葉、解説、次の一歩</td>
            </tr>
            <tr>
              <th scope="row">失恋のつらさ</th>
              <td data-label="向いているページ">
                <Link prefetch={false} href="/worry/shitsuren" className={linkCls}>
                  失恋したばかりのあなたへ
                </Link>
              </td>
              <td data-label="わかること">気持ちに寄りそう読みものと小さな一歩</td>
            </tr>
            <tr>
              <th scope="row">ふたりの相性</th>
              <td data-label="向いているページ">
                <Link prefetch={false} href="/aisho" className={linkCls}>
                  ふたり相性みくじ
                </Link>
              </td>
              <td data-label="わかること">名前と生年月日で見る今日の相性</td>
            </tr>
            <tr>
              <th scope="row">自分の恋のかたち</th>
              <td data-label="向いているページ">
                <Link prefetch={false} href="/love-type" className={linkCls}>
                  恋愛タイプ診断
                </Link>
              </td>
              <td data-label="わかること">12問でわかる8つの恋愛タイプ</td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section id="renraku" title="元彼に連絡していい？連絡の前に確かめること">
        <p>連絡していいかどうかは、占いの結果ではなく、相手の意思と今の状況で決めてください。送る前に、次のことを確かめましょう。</p>
        <Bullets
          items={[
            "「連絡しないで」と言われていないか。言われていたら、連絡はやめましょう。",
            "相手に今の恋人がいないか。いる場合は、その関係を乱す連絡はやめましょう。",
            "返事がなくても、追加の連絡を重ねずに止められるか。",
            "深夜や気持ちが高ぶっているときではなく、落ち着いた時間に短く送れるか。",
          ]}
        />
        <p>送りたい言葉は下書きに書いて、一晩置いてから読み直すと、後悔の少ない判断ができます。</p>
        <p>
          冷却期間に連絡したくなったら、すぐに送らず、友達と過ごしたり通知を切ったりして気持ちが落ち着くまで待ってみてください。連絡したい衝動が強い日ほど、送る前に一晩置くことが自分を守ります。
        </p>
      </Section>

      <Section id="block" title="ブロックされた・返信がないとき">
        <p>ブロックされているときは、別のアカウントや共通の友だち経由で連絡するのはやめましょう。ブロックは「今は連絡を取りたくない」という相手の意思です。</p>
        <Bullets
          items={[
            "別アカウントを作って様子を探らない。",
            "友だちに伝言や説得を頼まない。",
            "相手の家や学校の近くで待ち伏せしない。",
            "返信がないときも、追いメッセージを重ねない。",
          ]}
        />
        <p>連絡が取れない時間は、相手を待つためだけでなく、自分の生活を取り戻す時間として使ってください。あなたの価値は、ブロックや返信の有無では決まりません。</p>
      </Section>

      <Section id="toha" title="復縁占いとは？">
        <p>
          復縁占いは、一度別れた相手ともう一度やり直したい状況に合わせて、今日の言葉と次の一歩を受け取る占いです。このページでは、恋ことみくじの恋みくじを「復縁したい」の状態で引く形にしています。
        </p>
        <p>タロットや生年月日を使う占いとは違い、カードの意味や誕生日を覚える必要はありません。言葉はすべて恋のことについてのオリジナルです。</p>
      </Section>

      <Section id="ataru" title="復縁占いは当たる？大凶が出たらどうする">
        <p>この占いは、恋の出来事を言い当てるものではありません。遊びの目安で、吉凶が復縁の結果を決めることはありません。</p>
        <p>
          大凶はふだんの日で{KIKKYO_ODDS.normal.daikyo}
          %出ますが、言葉と次の一歩はやさしく書かれています。悪い予言ではなく、立ち止まって整える合図として読んでください。当てはまる部分だけを拾って大丈夫です。
        </p>
      </Section>

      <Section id="kokoro" title="つらいとき・諦めるか迷うとき">
        <p>復縁を願う気持ちと、前に進みたい気持ちが両方あって当たり前です。どちらかを選ぶことを、占いの結果で急がなくて大丈夫です。</p>
        <Bullets
          items={[
            "睡眠と食事だけは、できる範囲で大切にする。",
            "相手のSNSを見て落ち込む日は、少し距離を置いてみる。",
            "信頼できる友だちや家族に、気持ちを話してみる。",
          ]}
        />
        <p>
          怖い思いをした関係や、支配・暴力・つきまといがあった場合は、復縁より安全を優先してください。つらさが長く続くときは、ひとりで抱えず、身近な大人や
          <Link prefetch={false} href="/disclaimer" className={linkCls}>
            困ったときの相談先
          </Link>
          に頼ってください。
        </p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の使い方">
        <p>中学生や高校生でも、そのまま使えます。入れるのはニックネームだけで、本名や連絡先は聞きません。性別や年代は答えたい場合だけで大丈夫です。</p>
        <Bullets
          items={[
            "学校で毎日顔を合わせる相手には、あいさつ程度の穏やかな距離から。",
            "結果の吉凶で、自分の恋や相手を決めつけない。",
            "つらい日は、信頼できる友だちや家族に気持ちを話してみる。",
          ]}
        />
        <p>無料と書いてあっても、結果の続きで支払いを求めるサイトには注意してください。このページは最後まで無料です。</p>
      </Section>

      <Section id="furikaeri" title="復縁を考える前の振り返りチェック">
        <p>
          連絡するかどうかを決める前に、別れた理由、別れてからたった時間、自分が本当に望むこと、相手の今の意思を、ひとつずつ振り返ってみましょう。復縁できる可能性の数字を出すチェックではありません。
        </p>
        <p>
          4つの質問に答えると、今の状況に合わせた振り返りの言葉が表示されます。答えはこの画面の中だけで使われ、送信も保存もされません。もう少しはっきりした言葉がほしいときは、チェックの中の「はっきりモード」をオンにできます。きつい言葉や、結果を決めつける言葉は使いません。
        </p>
        <FukuenChecklist />
      </Section>

      <Section id="hoka" title="ほかの占い・読みものとの使い分け">
        <p>
          気持ちをゆっくり読みたいときは
          <Link prefetch={false} href="/worry/fukuen" className={linkCls}>
            復縁したいあなたへ
          </Link>
          、失恋の痛みが強いときは
          <Link prefetch={false} href="/worry/shitsuren" className={linkCls}>
            失恋したばかりのあなたへ
          </Link>
          が向いています。今日の恋みくじを状況なしで引くときは
          <Link prefetch={false} href="/" className={linkCls}>
            トップページ
          </Link>
          からどうぞ。
        </p>
        <p>占う、読む、休む、と今の気持ちに合わせて使い分けてください。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="fukuen" />
    </div>
  );
}
