import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { KIKKYO_ODDS } from "@/lib/draw";
import { KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { Bullets, Section } from "./HomeContent";
import ContentImage from "./ContentImage";
import FaqList from "./FaqList";
import KataomoiSelfCheck from "./KataomoiSelfCheck";

// /kataomoi page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: the CTA opens
// /draw?status=kataomoi so 片思い中 is preselected, one draw per day with
// the 04:00 JST reset, 427 words total, odds render from KIKKYO_ODDS.
// 脈あり diagnosis belongs to /signs; this page links there instead of
// running its own check (cannibalization rule).

const STEPS = [
  "好きな人のことを思い浮かべて、このページの上のボタンを押します。",
  "「片思い中」が選ばれた状態で開くので、ニックネームなど答えたい項目だけ入れます。",
  "恋文を開くと、運勢と言葉、解説、次の一歩が表示されます。",
  "気に入った言葉は画像にして残せます。明日、朝4時以降にまた引けます。",
] as const;

const LEVEL_READING: Record<string, string> = {
  daidaikichi: "大安と行事の日だけの特別な追い風。迷っていた一歩を出してみて。",
  daikichi: "流れの良いとき。素直な言葉が届きやすい時期です。",
  chukichi: "急がず少しずつ距離を縮めるとき。会話を重ねてみて。",
  shokichi: "小さな幸運が積み重なるとき。気づかいが効きます。",
  kichi: "ふだんどおりが一番。無理に動かなくて大丈夫。",
  suekichi: "先で運が開くとき。焦らず種をまく時期です。",
  daikyo: "立ち止まって整える合図。言葉はやさしく書かれています。",
};

const FAQ = [
  {
    q: "片思い占いは無料ですか？登録は必要ですか？",
    a: "無料で、登録もログインも必要ありません。ボタンを押して、そのまま引けます。",
  },
  {
    q: "片思いが叶うかどうか、わかりますか？",
    a: "叶うかどうかを言い当てる占いではありません。今日の流れの目安と言葉、次の一歩が届くので、気持ちを整理するきっかけにしてください。",
  },
  {
    q: "脈ありかどうかもわかりますか？",
    a: "脈ありのサインを数えるのは脈あり診断の担当です。10問のはい・いいえで、あの人の行動のサインを数えられます。",
  },
  {
    q: "一日何回引けますか？",
    a: "一日ひとつです。日本時間の朝4時に切りかわるので、朝4時以降に新しい結果を引けます。同じ日に開くと、最初の結果がもう一度表示されます。",
  },
  {
    q: "大凶が出たら、片思いは終わりですか？",
    a: "終わりではありません。大凶はふだんの日で7%出る運勢で、言葉と次の一歩はやさしく書かれています。立ち止まって整える合図として読んでください。",
  },
  {
    q: "相手の名前を入れる必要がありますか？",
    a: "ありません。入れるのは自分のニックネームだけで、本名は不要です。答えたくない項目は「ひみつ」のままで引けます。",
  },
  {
    q: "告白する日を占いで決めてもいいですか？",
    a: "決めなくて大丈夫です。結果は行動のヒントで、決めるのはあなたの気持ちと相手との時間です。気が進まない日は、自分の気持ちを優先してください。",
  },
  {
    q: "片思いを諦めるべきか、チェックでわかりますか？",
    a: "諦めるべきかどうかを決めるチェックではありません。5つの質問で、相手とのバランスや自分の心の余裕を振り返る目安です。答えは送信も保存もされません。",
  },
  {
    q: "中学生や高校生でも使えますか？",
    a: "使えます。入れるのはニックネームだけで、本名や連絡先は聞きません。性別や年代は答えたい場合だけで大丈夫です。結果の吉凶で、自分の恋や相手を決めつけないでください。",
  },
] as const;

const DESCRIPTION =
  "片思い占いは、「片思い中」を選んだ状態で一日ひとつ引ける無料の恋みくじです。運勢と言葉、解説、次の一歩が届きます。登録不要で、告白や連絡の目安に使えます。中学生・高校生もそのまま使えます。";

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function KataomoiContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["kataomoi"],
        "@id": "https://www.koimikujido-omikujido.com/kataomoi#app",
        name: "片思い占い（片思い中の恋みくじ）",
        url: "https://www.koimikujido-omikujido.com/kataomoi",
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
          { "@type": "ListItem", position: 2, name: "片思い占い", item: "https://www.koimikujido-omikujido.com/kataomoi" },
        ],
      },
      {
        "@type": "HowTo",
        name: "片思い占いのやり方",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "片思い占いの吉凶7種類と出る割合",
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

      <Section id="yarikata" title="片思い占いのやり方：ボタンを押して引くだけ">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
          <p>やり方は、好きな人を思い浮かべてボタンを押すだけです。名前や生年月日を入れる占いではないので、準備はいりません。</p>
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
          <ContentImage src="/images/content/kataomoi.webp" alt="桜の木の下で恋文を持ち、朝日の中で好きな人を見つめることりのイラスト" caption="片思いの気持ちに、やさしい言葉を" />
        </div>
        <p>
          引くのは一日ひとつで、同じ言葉は30日以内に繰り返しません。毎日少しずつ違う言葉が届くので、片思い診断のように一度で結論を出すのではなく、気持ちの変化を眺める使い方が向いています。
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
          言葉は全部で427通りあり、「片思い中」を選ぶと、その状況に合わせた言葉と、みんな向けの言葉から選ばれます。大安の日は大吉が出やすくなり、大大吉は大安と行事の日だけ出ます。
        </p>
      </Section>

      <Section id="kanau" title="片思いは叶う？占いでわかること・わからないこと">
        <p>片思いが叶うかどうかを言い当てることは、この占いではできません。わかるのは、今日の流れの目安と、気持ちを整理する言葉です。</p>
        <p>
          片思い占いで「叶う」と出るサイトもありますが、相手の気持ちは相手にしかわかりません。だから恋ことみくじは、可能性の数字ではなく、今日できる小さな一歩を一緒に届けます。
        </p>
        <Bullets
          items={[
            "良い運勢の日は、話しかける・誘うなど小さな行動の後押しに使う。",
            "控えめな運勢の日は、相手の反応を数日の流れで見る日にする。",
            "どちらの日も、結果だけで告白や連絡を決めない。",
          ]}
        />
      </Section>

      <Section id="myaku" title="脈ありか気になるとき">
        <p>
          脈ありかどうかは、占いより相手の行動を数えるほうが整理できます。片思い脈ありのサインは、
          <Link prefetch={false} href="/signs" className={linkCls}>
            脈あり診断
          </Link>
          で10問のはい・いいえに答えると数えられます。
        </p>
        <p>
          サインはひとつで決めつけず、いくつ重なっているか、ほかの人への態度と違うかで見てください。答えは送信されず、どこにも保存されません。
        </p>
        <p>
          「相手はどう思ってる？」と気になるとき、視線だけでは脈ありとは言えません。メッセージが続かない日があっても、それだけで脈なしと決める必要もありません。両片思いなのか、片思いか両思いかは、実際の会話や誘いへの返事を少しずつ見て確かめることが大切です。
        </p>
      </Section>

      <Section id="shindan" title="片思い診断とのちがい・使い分け">
        <p>片思い診断は質問に答えて状態を数えるもので、このページの占いは一日ひとつの言葉を受け取るものです。気になることに合わせて使い分けてください。</p>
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
              <td data-label="向いているページ">このページ（片思い占い）</td>
              <td data-label="わかること">運勢と言葉、解説、次の一歩</td>
            </tr>
            <tr>
              <th scope="row">あの人のサイン</th>
              <td data-label="向いているページ">
                <Link prefetch={false} href="/signs" className={linkCls}>
                  脈あり診断
                </Link>
              </td>
              <td data-label="わかること">10問で数える脈ありサイン</td>
            </tr>
            <tr>
              <th scope="row">ふたりの相性</th>
              <td data-label="向いているページ">
                <Link prefetch={false} href="/aisho" className={linkCls}>
                  ふたり相性みくじ
                </Link>
              </td>
              <td data-label="わかること">ニックネームで見る今日の相性（生年月日は任意）</td>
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

      <Section id="toha" title="片思い占いとは？">
        <p>
          片思い占いは、好きな人がいる状況に合わせて、今日の言葉と次の一歩を受け取る占いです。このページでは、恋ことみくじの恋みくじを「片思い中」の状態で引く形にしています。
        </p>
        <p>タロットや生年月日を使う占いとは違い、カードの意味や誕生日を覚える必要はありません。言葉はすべて恋のことについてのオリジナルです。</p>
      </Section>

      <Section id="ataru" title="片思い占いは当たる？大凶が出たらどうする">
        <p>この占いは、恋の出来事を言い当てるものではありません。遊びの目安で、吉凶が恋の結果を決めることはありません。</p>
        <p>
          大凶はふだんの日で{KIKKYO_ODDS.normal.daikyo}
          %出ますが、言葉と次の一歩はやさしく書かれています。悪い予言ではなく、立ち止まって整える合図として読んでください。当てはまる部分だけを拾って大丈夫です。
        </p>
      </Section>

      <Section id="kokuhaku" title="告白が怖いときの使い方">
        <p>告白が怖いときは、占いの結果で決めなくて大丈夫です。決めるのは、あなたの気持ちと相手との時間です。</p>
        <Bullets
          items={[
            "長い言葉より、短くて正直な一文を用意しておく。",
            "相手が落ち着いて聞ける場所と時間をえらぶ。",
            "答えがどうでも、伝えた自分を責めないと先に決めておく。",
          ]}
        />
        <p>迷いが強い日は、今日の一歩を「あいさつをひとつ増やす」くらいに小さくして大丈夫です。</p>
      </Section>

      <Section id="line" title="LINE・返信待ちで不安なとき">
        <p>返信が来ない時間は長く感じますが、返信の速さと気持ちの大きさは、必ずしも同じではありません。</p>
        <Bullets
          items={[
            "スマホを置いて、お茶や散歩など別のことに少し集中する。",
            "相手にも忙しい時間があると、ひと呼吸おいて考える。",
            "送りたい言葉は下書きに書いて、明日の自分に判断をまかせる。",
          ]}
        />
        <p>あなたの価値は、返信の速さでは決まりません。</p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の使い方">
        <p>中学生や高校生でも、そのまま使えます。入れるのはニックネームだけで、本名や連絡先は聞きません。性別や年代は答えたい場合だけで大丈夫です。</p>
        <Bullets
          items={[
            "学校で話す機会が少ない相手には、まずあいさつと短い会話から。",
            "結果の吉凶で、自分の恋や相手を決めつけない。",
            "つらい日は、信頼できる友だちや家族に気持ちを話してみる。",
          ]}
        />
        <p>無料と書いてあっても、結果の続きで支払いを求めるサイトには注意してください。このページは最後まで無料です。</p>
      </Section>

      <Section id="akirameru" title="「諦めるべき？」と迷うときのセルフチェック">
        <p>
          「諦めるべきかな」と迷う日があっても、答えを今日出さなくて大丈夫です。このセルフチェックは、相手とのバランスと自分の心の余裕を振り返るための目安で、続ける・諦めるを決めつけるものではありません。
        </p>
        <p>
          5つの質問に答えると、今の気持ちに合わせたやさしい言葉と小さな一歩が表示されます。答えはこの画面の中だけで使われ、送信も保存もされません。つらさが大きいときは、恋をがんばることより、自分の心と体をいたわることを優先してください。
        </p>
        <KataomoiSelfCheck />
      </Section>

      <Section id="hoka" title="ほかの占い・読みものとの使い分け">
        <p>
          気持ちをゆっくり読みたいときは
          <Link prefetch={false} href="/worry/kataomoi" className={linkCls}>
            片思い中のあなたへ
          </Link>
          、ふたりの相性を見たいときは
          <Link prefetch={false} href="/aisho" className={linkCls}>
            ふたり相性みくじ
          </Link>
          が向いています。今日の恋みくじを状況なしで引くときは
          <Link prefetch={false} href="/" className={linkCls}>
            トップページ
          </Link>
          からどうぞ。
        </p>
        <p>占う、数える、読む、と目的で使い分けてください。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="kataomoi" />
    </div>
  );
}
