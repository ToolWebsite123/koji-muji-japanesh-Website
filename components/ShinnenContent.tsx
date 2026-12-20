import Link from "next/link";
import { KIKKYO_LABEL, type Kikkyo } from "@/lib/kikkyo";
import { MONTH_MARK, MONTH_THEME, SHINNEN_BEST_MONTHS, SHINNEN_REST_MONTHS, SHINNEN_WEIGHTS } from "@/lib/shinnen";
import { Bullets, Section } from "./HomeContent";

// /shinnen page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: December already draws
// next year's fortune, one result per year per device kept in localStorage
// and never sent, odds and month themes render from lib/shinnen.ts, no input
// at all, no redraw (paid or free). The year is passed in, never hardcoded.

const STEPS = [
  "「新年恋みくじをひく」を押します。",
  "金色の恋文が開いて、吉凶と恋の言葉が表示されます。",
  "12か月の恋ごよみで、恋の追い風月を確かめます。",
] as const;

const LEVEL_READING: Record<Kikkyo, string> = {
  daidaikichi: "恋の追い風が強い一年。迷っていた一歩を出してみて。",
  daikichi: "流れの良い一年。素直な言葉が届きやすい年です。",
  chukichi: "急がず少しずつ距離を縮める一年。会話を重ねてみて。",
  shokichi: "小さな幸運が積み重なる一年。気づかいが効きます。",
  kichi: "ふだんどおりが一番の一年。無理に動かなくて大丈夫。",
  suekichi: "先で運が開く一年。焦らず種をまく時期です。",
  daikyo: "立ち止まって整える一年。悪い一年という意味ではありません。",
};

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function ShinnenContent({ year }: { year: number }) {
  const faq = [
    {
      q: "新年のおみくじはいつから引けますか？",
      a: `12月から翌年の分が引けます。${year}年の分は${year - 1}年12月から${year}年11月まで引けます。`,
    },
    {
      q: "松の内を過ぎてしまいました。まだ引けますか？",
      a: "引けます。初詣やおみくじに決まった期限はなく、このページではその年の間いつでも引けます。",
    },
    {
      q: "大凶が出たら悪い一年になりますか？",
      a: "なりません。大凶は5%で出る、立ち止まって整える年の目安です。言葉と次の一歩を読んでみてください。",
    },
    {
      q: "引き直しはできますか？",
      a: "できません。一年にひとつだけで、有料の引き直しもありません。開き直しても同じ結果が表示されます。",
    },
    {
      q: "結果はほかの人に見られますか？",
      a: "見られません。結果は送信されず、この端末の中だけに保存されます。名前も入力していません。",
    },
    {
      q: "無料ですか？登録は必要ですか？",
      a: "無料で、登録もログインも必要ありません。入力する項目もありません。",
    },
    {
      q: "片思い中でも引けますか？",
      a: "引けます。恋の追い風月と次の一歩を、小さな一歩を置く月の目安として使ってください。",
    },
    {
      q: "中学生でも使えますか？",
      a: "使えます。入力項目がなく、大人の恋愛の場面もありません。",
    },
  ] as const;

  const description = `新年のおみくじは、${year}年の恋愛運を一年に一度だけ占う無料の新年恋みくじです。吉凶と12か月の恋ごよみ、恋の追い風月がわかります。登録不要で、結果はこの端末に保存されます。`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://koimikujido.com/shinnen#app",
        name: `新年のおみくじ（${year}年 新年恋みくじ）`,
        url: "https://koimikujido.com/shinnen",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description,
        isPartOf: { "@id": "https://koimikujido.com/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://koimikujido.com/" },
          { "@type": "ListItem", position: 2, name: "新年のおみくじ", item: "https://koimikujido.com/shinnen" },
        ],
      },
      {
        "@type": "HowTo",
        name: "新年のおみくじのやり方",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "新年恋みくじの吉凶7種類",
        itemListElement: SHINNEN_WEIGHTS.map(([level], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: KIKKYO_LABEL[level],
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  const calmMonths = 12 - SHINNEN_BEST_MONTHS - SHINNEN_REST_MONTHS;

  return (
    <div className="flex flex-col gap-12 pb-10 pt-4">
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="yarikata" title="新年のおみくじのやり方">
        <p>やり方は、ボタンを一度押すだけです。登録も支払いも、入力する項目もありません。</p>
        <ol className="grid gap-3 md:grid-cols-3">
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
          結果はこの端末の中だけに保存されるので、{year}年の間は開くたびに同じ結果が見られます。どこにも送信されません。
        </p>
      </Section>

      <Section id="kekka" title="結果の見方：吉凶7種類と恋の追い風月">
        <p>
          結果は、吉凶7種類のどれか1つと、恋の言葉、次の一歩です。新年は明るい始まりなので、良い吉凶が出やすくなっています。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">吉凶</th>
              <th scope="col">出やすさ</th>
              <th scope="col">一年の読み方</th>
            </tr>
          </thead>
          <tbody>
            {SHINNEN_WEIGHTS.map(([level, weight]) => (
              <tr key={level}>
                <th scope="row">{KIKKYO_LABEL[level]}</th>
                <td data-label="出やすさ">{weight}%</td>
                <td data-label="一年の読み方">{LEVEL_READING[level]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          12か月の恋ごよみでは、{MONTH_MARK.best.sign}
          {MONTH_MARK.best.label}が{SHINNEN_BEST_MONTHS}か月、{MONTH_MARK.calm.sign}
          {MONTH_MARK.calm.label}が{calmMonths}か月、{MONTH_MARK.rest.sign}
          {MONTH_MARK.rest.label}が{SHINNEN_REST_MONTHS}か月つきます。{MONTH_MARK.best.sign}
          の{SHINNEN_BEST_MONTHS}か月が、結果の上のほうに表示される恋の追い風月です。
        </p>
      </Section>

      <Section id="koyomi" title="12か月の恋ごよみ">
        <p>
          12か月の恋ごよみは、1月から12月まで、その月のテーマとことりのひとことを並べたものです。月ごとに{MONTH_MARK.best.sign}、{MONTH_MARK.calm.sign}、{MONTH_MARK.rest.sign}の印がつきます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">月</th>
              <th scope="col">テーマ</th>
            </tr>
          </thead>
          <tbody>
            {MONTH_THEME.map((theme, i) => (
              <tr key={theme}>
                <th scope="row">{i + 1}月</th>
                <td data-label="テーマ">{theme}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          テーマは毎年同じで、印とひとことは人によって違います。{MONTH_MARK.rest.sign}
          {MONTH_MARK.rest.label}の月は、恋を休む月ではなく、自分の時間を大切にする月として読んでください。
        </p>
      </Section>

      <Section id="itsu" title="いつ引ける？12月から翌年の分が開きます">
        <p>
          この新年恋みくじは、12月になると翌年の分に切り替わり、その年の間はいつでも引けます。{year}年の占いは、{year - 1}年12月から{year}年11月まで引けます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">時期</th>
              <th scope="col">引ける分</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">12月</th>
              <td data-label="引ける分">翌年の新年恋みくじ</td>
            </tr>
            <tr>
              <th scope="row">1月〜11月</th>
              <td data-label="引ける分">その年の新年恋みくじ</td>
            </tr>
            <tr>
              <th scope="row">ホームの案内</th>
              <td data-label="引ける分">12月15日から1月31日まで表示</td>
            </tr>
          </tbody>
        </table>
        <p>
          神社やお寺の初詣は、三が日から松の内（関東は1月7日、関西は1月15日）までに行く人が多いです。ただ、初詣やおみくじに決まった期限はありません。
        </p>
        <p>
          松の内を過ぎてしまっても、このページではその年の分を引けます。お正月に引けなかった人も、思い立ったときに引いてみてください。
        </p>
      </Section>

      <Section id="toha" title="新年のおみくじとは？">
        <p>
          新年のおみくじとは、初詣などで新しい年の運勢や心構えを知るために引くおみくじのことです。{year}年の運勢を恋の面から見るのが、この新年恋みくじです。
        </p>
        <p>
          神社やお寺のおみくじには、恋愛、待ち人、縁談などの項目があることが多く、吉凶よりもその言葉を読むのが大切だと言われます。このページでは、恋の言葉と次の一歩がその役割をします。
        </p>
        <p>
          恋ことみくじの新年恋みくじは、このサイトのためのオリジナルです。神社やお寺のおみくじの代わりではなく、一年の恋を考えるきっかけとして使ってください。
        </p>
        <p>
          「おみくじ新年」や「新年おみくじ」と検索する人は、{year}年の運勢を年の初めに知りたい人が多いようです。このページは、その気持ちに恋の面から応える新年恋みくじです。
        </p>
      </Section>

      <Section id="ataru" title="当たる？大凶が出たらどうする">
        <p>
          このみくじは、{year}年の恋の出来事を言い当てるものではありません。遊びの目安で、吉凶が一年の恋を決めることはありません。
        </p>
        <p>
          大凶は5%の確率で出ますが、悪い一年の予言ではありません。立ち止まって自分を整える年として、言葉と次の一歩を読んでみてください。
        </p>
        <p>
          「当たっている」と感じるのは、言葉の中に今の自分と重なる部分を見つけたときです。当てはまる部分だけを拾い、違うと感じる部分は無理に受け入れなくて大丈夫です。
        </p>
      </Section>

      <Section id="hikinaoshi" title="引き直しはできる？一年にひとつだけ">
        <p>この新年恋みくじは、一年にひとつだけです。引き直しのボタンはなく、有料で引き直す仕組みもありません。</p>
        <p>
          神社やお寺のおみくじは、一つの願いに一回引くのが基本で、年に何回までという決まりはないと言われます。大吉が出るまで引き続けるより、最初に受け取った言葉を読むほうが大切です。
        </p>
        <p>結果は端末に保存されるので、開き直しても同じ結果です。端末の保存データを消すと、次に開いたときに新しい結果になることがあります。</p>
        <p>
          お正月のおみくじをいつまで引くか、一年に二回引いてよいかにも、決まった答えはありません。引いたおみくじを結ぶか持ち帰るかも神社やお寺で考え方が違うので、一年たった古いおみくじは、引いた場所の案内に従ってください。
        </p>
      </Section>

      <Section id="kataomoi" title="片思い・出会い待ちの使い方">
        <p>
          片思い中でも、出会いを待っているときでも、そのまま引けます。{year}年の恋愛運として、恋の追い風月と次の一歩を見てください。
        </p>
        <p>
          追い風月は、告白しなければいけない月ではありません。相手の好きなものを聞いてみるなど、小さな一歩を置く月の目安として使ってください。
        </p>
        <p>
          相手の気持ちのサインを整理したいときは、
          <Link prefetch={false} href="/signs" className={linkCls}>
            脈ありサインチェック
          </Link>
          も合わせて使えます。
        </p>
      </Section>

      <Section id="hozon" title="結果の保存とシェア画像">
        <p>結果はこの端末の中だけに保存され、サーバーには送信されません。名前も入力していないので、ほかの人に結果が見られることはありません。</p>
        <p>
          「シェア用の画像を作る」を押すと、吉凶と恋の言葉、追い風月の入った画像ができます。友達と見せ合ったり、一年の終わりに見返したりできます。
        </p>
        <p>
          神社やお寺で引いたおみくじは、持ち帰って読み返すのも、決められた場所に結ぶのも、どちらでもよいと言われます。木など、決められた場所以外には結ばないでください。
        </p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の使い方">
        <p>中学生や高校生でも、このみくじはそのまま使えます。入力する項目がないので、個人情報を入れる心配もありません。</p>
        <Bullets
          items={[
            "結果の吉凶で、自分の一年や相手を決めつけない。",
            "友達の結果をからかったり、比べ合って落ち込んだりしない。",
            "無料と書いてあっても、引き直しや鑑定で支払いを求める占いには注意する。",
          ]}
        />
        <p>恋の悩みがつらくなったときは、ひとりで抱えずに、信頼できる友達や家族、先生に話してみてください。</p>
      </Section>

      <Section id="hoka" title="ほかのみくじとの使い分け">
        <p>
          今日の恋の流れを見たいときは、
          <Link prefetch={false} href="/" className={linkCls}>
            今日の恋みくじ
          </Link>
          を引いてみてください。引く日の吉凶が気になるときは、
          <Link prefetch={false} href="/calendar" className={linkCls}>
            大安・六曜カレンダー
          </Link>
          で確かめられます。
        </p>
        <p>一年の恋を見わたす、今日の運勢を引く、日取りを確かめる、と目的で使い分けてください。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <div className="grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {faq.map(({ q, a }) => (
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
