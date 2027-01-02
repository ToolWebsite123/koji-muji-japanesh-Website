import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { KIKKYO_LABEL, type Kikkyo } from "@/lib/kikkyo";
import { seasonDateLabel, SEASON_KIKKYO_COUNTS, SEASON_MESSAGE_COUNT, SEASON_NEUTRAL_DESCRIPTION, SEASON_ORDER, SEASONS, type SeasonId } from "@/lib/season";
import { Bullets, Section } from "./HomeContent";
import ContentImage from "./ContentImage";
import FaqList from "./FaqList";

// /season page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: five seasons with fixed
// JST windows, 10 original messages each (50 total), kikkyo mix with no 大凶,
// one message per fortune day (04:00 JST reset) kept in localStorage and never
// sent, out of season the page shows 準備中 with the next season and days left.
// Season names, dates and counts render from lib/season.ts.

const STEPS = [
  "期間中にこのページを開きます。",
  "「○○恋みくじをひく」を押します。",
  "吉凶と恋の言葉、次の一歩を読みます。",
] as const;

const LEVEL_READING: Record<Exclude<Kikkyo, "daikyo">, string> = {
  daidaikichi: "特別な季節の追い風。迷っていた一歩を出してみて。",
  daikichi: "流れの良い季節。素直な言葉が届きやすい時期です。",
  chukichi: "急がず少しずつ距離を縮める季節。会話を重ねてみて。",
  shokichi: "小さな幸運が積み重なる季節。気づかいが効きます。",
  kichi: "ふだんどおりが一番の季節。無理に動かなくて大丈夫。",
  suekichi: "先で運が開く季節。焦らず種をまく時期です。",
};

const SEASON_USE: Record<SeasonId, string> = {
  valentine:
    "バレンタイン占いとして、気持ちを形にする前に引いて、渡す言葉を短く決める。友チョコや自分へのごほうびでも使えます。",
  sakura: "新しいクラスや環境で、最初に話しかけるきっかけにする。",
  tanabata: "七夕占いとして、先に引いて短冊の願いを決める。みんなに見える短冊には、好きな人の名前は書かない。",
  halloween: "友達と見せ合って、仮装やお菓子の話題のきっかけにする。",
  christmas:
    "クリスマス占いの結果を、誘うかどうか迷う日に軽い一言を送る目安にする。ひとりで過ごす日は、自分をいたわる言葉として読む。",
};

const FAQ = [
  {
    q: "クリスマス占いはいつ引けますか？",
    a: "12月20日から25日まで引けます。日付は日本時間です。",
  },
  {
    q: "期間外でも引けますか？",
    a: "引けません。期間外は、次の季節と始まるまでの日数が表示されます。",
  },
  {
    q: "大凶は出ますか？",
    a: "出ません。吉凶は大大吉から末吉までの6種類です。",
  },
  {
    q: "引き直しはできますか？",
    a: "同じ日はできません。一日にひとつだけで、有料の引き直しもありません。次の日は朝4時以降に新しい言葉が選ばれます。",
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
    a: "引けます。次の一歩を、無理のない小さな行動の目安として使ってください。",
  },
  {
    q: "中学生でも使えますか？",
    a: "使えます。入力項目がなく、大人の恋愛の場面もありません。",
  },
] as const;

// Neutral year-round description (Group C item 20): this JSON-LD is baked
// into the prerendered HTML, so it must not name one season as current.
const DESCRIPTION = SEASON_NEUTRAL_DESCRIPTION;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function SeasonContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["season"],
        "@id": "https://www.koimikujido-omikujido.com/season#app",
        name: "季節の恋みくじ",
        url: "https://www.koimikujido-omikujido.com/season",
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
          { "@type": "ListItem", position: 2, name: "季節の恋みくじ", item: "https://www.koimikujido-omikujido.com/season" },
        ],
      },
      {
        "@type": "HowTo",
        name: "季節の恋みくじのやり方",
        step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "ItemList",
        name: "季節の恋みくじの5つの季節",
        itemListElement: SEASON_ORDER.map((id, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: SEASONS[id].name,
          description: seasonDateLabel(id),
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

  const totalMessages = SEASON_ORDER.length * SEASON_MESSAGE_COUNT;

  return (
    <div className="flex flex-col gap-12 pb-10 pt-4">
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="yarikata" title="季節の恋みくじのやり方">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
          <p>やり方は、期間中にボタンを一度押すだけです。登録も支払いも、入力する項目もありません。</p>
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
          <ContentImage src="/images/content/season.webp" alt="雪とクリスマスの灯りの中で、ことりが季節の恋文を届けるイラスト" caption="季節ごとに、ことりの恋文" />
        </div>
        <p>結果はこの端末の中だけに保存されるので、同じ日は開き直しても同じ言葉が見られます。どこにも送信されません。</p>
      </Section>

      <Section id="kikan" title="5つの季節と引ける期間">
        <p>引ける期間は季節ごとに決まっていて、期間の外では引けません。日付はすべて日本時間です。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">季節</th>
              <th scope="col">引ける期間</th>
              <th scope="col">言葉の数</th>
            </tr>
          </thead>
          <tbody>
            {SEASON_ORDER.map((id) => (
              <tr key={id}>
                <th scope="row">{SEASONS[id].name}</th>
                <td data-label="引ける期間">{seasonDateLabel(id)}</td>
                <td data-label="言葉の数">{SEASON_MESSAGE_COUNT}通</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          クリスマス占いも含め、5つの季節を合わせると言葉は{totalMessages}通です。どの季節も、その季節のためだけに書かれたオリジナルの言葉です。
        </p>
      </Section>

      <Section id="kekka" title="結果の見方：吉凶6種類と10通の言葉">
        <p>結果は、吉凶6種類のどれか1つと、恋の言葉、次の一歩です。季節の恋みくじには大凶がありません。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">吉凶</th>
              <th scope="col">10通の内訳</th>
              <th scope="col">読み方</th>
            </tr>
          </thead>
          <tbody>
            {SEASON_KIKKYO_COUNTS.map(([level, count]) => (
              <tr key={level}>
                <th scope="row">{KIKKYO_LABEL[level]}</th>
                <td data-label="10通の内訳">{count}通</td>
                <td data-label="読み方">{LEVEL_READING[level as Exclude<Kikkyo, "daikyo">]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>内訳はどの季節も同じです。末吉でも、季節の終わりに向けて整える言葉として読んでください。</p>
      </Section>

      <Section id="tanoshimi" title="季節ごとの楽しみ方">
        <p>季節ごとの楽しみ方は、行事の過ごし方に合わせて変えられます。結果の次の一歩を、その日の小さな行動の目安にしてください。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">季節</th>
              <th scope="col">楽しみ方</th>
            </tr>
          </thead>
          <tbody>
            {SEASON_ORDER.map((id) => (
              <tr key={id}>
                <th scope="row">{SEASONS[id].name.replace("恋みくじ", "")}</th>
                <td data-label="楽しみ方">{SEASON_USE[id]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>どの季節も、結果どおりに動かなければいけないわけではありません。当てはまる部分だけを拾って大丈夫です。</p>
        <p>
          クリスマスに告白するか迷うときは、当日がロマンチックでも、断られたときの気持ちも考えておくと安心です。クリスマス前に伝えるか当日に伝えるかに正解はなく、彼氏や彼女として一緒に過ごしたいなら、早めに気持ちを伝える方法もあります。脈が薄いと感じるときは、占いの結果だけで決めず、普段のやりとりを大切にしてください。
        </p>
      </Section>

      <Section id="kikan-gai" title="期間外はどうなる？次の季節まで">
        <p>期間外は「ただいま準備中です」と表示され、引くボタンは出ません。次の季節の名前と、始まるまでの日数が表示されます。</p>
        <p>5つの季節のカードには「近日公開」と出ます。期間が始まると、その季節のカードとボタンに切り替わります。</p>
        <p>待っている間は、今日の恋みくじを引いて過ごせます。季節の言葉は、期間が来てからのお楽しみです。</p>
      </Section>

      <Section id="toha" title="季節の恋みくじとは？">
        <p>
          クリスマス占いは、クリスマスの恋愛運を季節の言葉で見る、期間限定の恋みくじです。バレンタインや七夕など、季節の恋愛占いを一年の行事に合わせて引けるのがこのページです。
        </p>
        <p>星座や血液型、生年月日は使いません。その日の吉凶と言葉を、行事の過ごし方を考えるきっかけとして使ってください。</p>
        <p>恋ことみくじの季節恋みくじは、このサイトのためのオリジナルです。神社やお寺のおみくじの代わりではありません。</p>
      </Section>

      <Section id="ataru" title="当たる？末吉が出たらどうする">
        <p>このみくじは、クリスマスやバレンタインの出来事を言い当てるものではありません。遊びの目安で、吉凶が恋の結果を決めることはありません。</p>
        <p>大凶はありませんが、末吉が出ることもあります。悪い季節の予言ではなく、先で運が開く言葉として読んでください。</p>
        <p>「当たっている」と感じるのは、言葉の中に今の自分と重なる部分を見つけたときです。違うと感じる部分は、無理に受け入れなくて大丈夫です。</p>
      </Section>

      <Section id="hikinaoshi" title="引き直しはできる？一日にひとつだけ">
        <p>季節の恋みくじは一日にひとつだけで、同じ日に引き直すボタンはありません。有料で引き直す仕組みもありません。</p>
        <p>日付は日本時間の朝4時に切り替わります。次の日は新しい言葉が選ばれますが、同じ言葉が続くこともあります。</p>
        <p>結果は端末に保存されるので、開き直しても同じ結果です。端末の保存データを消すと、同じ日でも新しい結果になることがあります。</p>
      </Section>

      <Section id="kataomoi" title="片思い・ひとりで過ごす日の使い方">
        <p>片思い中でも、ひとりで過ごす行事の日でも、そのまま引けます。次の一歩を、無理のない小さな行動の目安として使ってください。</p>
        <p>クリスマスに誘うかどうかは、結果だけで決めなくて大丈夫です。相手の予定や自分の気持ちを先に考えて、軽い一言から始めてみてください。</p>
        <p>
          相手の気持ちのサインを整理したいときは、
          <Link prefetch={false} href="/signs" className={linkCls}>
            脈ありサインチェック
          </Link>
          も合わせて使えます。
        </p>
      </Section>

      <Section id="chugakusei" title="中学生・高校生の使い方">
        <p>中学生や高校生でも、このみくじはそのまま使えます。入力する項目がないので、個人情報を入れる心配もありません。</p>
        <Bullets
          items={[
            "結果の吉凶で、自分の季節や相手を決めつけない。",
            "プレゼントやチョコの値段で、気持ちを比べない。",
            "無料と書いてあっても、引き直しや鑑定で支払いを求める占いには注意する。",
          ]}
        />
        <p>行事の日に恋の悩みがつらくなったときは、ひとりで抱えずに、信頼できる友達や家族、先生に話してみてください。</p>
      </Section>

      <Section id="hoka" title="ほかのみくじとの使い分け">
        <p>
          今日の恋の流れを見たいときは、
          <Link prefetch={false} href="/" className={linkCls}>
            今日の恋みくじ
          </Link>
          を引いてみてください。一年の恋を見わたしたいときは、
          <Link prefetch={false} href="/shinnen" className={linkCls}>
            新年恋みくじ
          </Link>
          も引けます。
        </p>
        <p>季節の行事に合わせる、今日の運勢を引く、一年を見わたす、と目的で使い分けてください。</p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="season" />
    </div>
  );
}
