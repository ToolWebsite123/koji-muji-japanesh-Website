import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import UpdatedDate from "./UpdatedDate";
import { LOVE_WORDS, WORD_CATEGORIES } from "@/lib/words";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";
import ContentImage from "./ContentImage";

// /words page body written 2026-12-20 following the owner's SEO process
// (seo-content-writer zip), checked against the code: 37 words in 4
// categories from lib/words.ts, search matches word/yomi/meaning with
// kana-insensitive normalization, every word carries a hint.

const STEPS = [
  "検索欄に「きどく」や「大安」のように入れる",
  "カテゴリのボタンで、気持ちや連絡・SNSなどに絞る",
  "言葉のカードで、意味とヒントを読む",
] as const;

const CATEGORY_EXAMPLES: Record<string, string> = {
  feeling: "一目ぼれ、胸キュン、ときめき、せつない",
  situation: "片思い、両思い、脈あり、告白、復縁",
  message: "既読スルー、未読スルー、即レス、DM",
  omikuji: "大吉、大凶、六曜、大安、縁結び、赤い糸",
};

const SIMILAR_ROWS = [
  ["胸キュン", "自分の胸がきゅっとする気持ち"],
  ["ときめき", "期待やよろこびで心が高なる気持ち"],
  ["脈あり", "相手にも好意がありそうな見こみ"],
  ["両思い", "おたがいに好きでいる状態"],
  ["未練", "終わった恋が心に残っている気持ち"],
  ["復縁", "別れた相手ともう一度恋人にもどること"],
] as const;

const FAQ = [
  {
    q: "胸キュンの意味は何ですか？",
    a: "相手の言葉やしぐさに、胸がきゅっとしめつけられるようにときめくことです。うれしさと少しの切なさが混ざった気持ちを表します。",
  },
  {
    q: "既読スルーは脈なしという意味ですか？",
    a: "そうとは限りません。忙しかったり、返事を考えていたりすることもあります。続けて送らず、少し時間をおいてみてください。",
  },
  {
    q: "脈ありとはどういう意味ですか？",
    a: "相手にも自分への好意がありそうで、恋が実る見こみがある状態です。反対は脈なしで、どちらも目安の言葉です。",
  },
  {
    q: "知りたい言葉が見つからないときは？",
    a: "読み方の一部や、意味にありそうな言葉で検索してみてください。それでもない言葉は、この辞典にはまだ載っていません。",
  },
  {
    q: "無料ですか？登録は必要ですか？",
    a: "無料で、登録もログインも必要ありません。何度でも検索できます。",
  },
  {
    q: "中学生でも使えますか？",
    a: "使えます。学校生活で出会う言葉を中心に、大人の関係の言葉は載せていません。",
  },
  {
    q: "大吉や末吉の順番は決まっていますか？",
    a: "決まっていません。順番は神社やお寺によって違うことがあるので、言葉の意味として受け取ってください。",
  },
  {
    q: "言葉の意味どおりに考えていいですか？",
    a: "意味は目安として使ってください。相手の気持ちは、言葉の名前ではなく実際のやりとりで確かめることが大切です。",
  },
] as const;

const DESCRIPTION =
  "恋愛用語37語の意味を、気持ち・恋の状況・連絡・SNS・おみくじ・暦の4つに分けてやさしく解説します。胸キュンや脈あり、既読スルー、大安まで読み方と小さなヒントつき。登録不要で無料です。";

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function WordsContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        dateModified: CONTENT_UPDATED["words"],
        "@id": "https://www.koimikujido-omikujido.com/words#page",
        name: "恋愛用語 37語の意味をやさしく解説",
        url: "https://www.koimikujido-omikujido.com/words",
        inLanguage: "ja",
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
        description: DESCRIPTION,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "恋愛用語", item: "https://www.koimikujido-omikujido.com/words" },
        ],
      },
      {
        "@type": "DefinedTermSet",
        name: `恋愛用語${LOVE_WORDS.length}語`,
        url: "https://www.koimikujido-omikujido.com/words",
        hasDefinedTerm: LOVE_WORDS.map((w) => ({
          "@type": "DefinedTerm",
          name: w.word,
          description: w.meaning,
          url: `https://www.koimikujido-omikujido.com/words#${w.id}`,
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

      <Section id="tsukaikata" title="恋愛用語の調べ方">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p>調べ方は、上の検索欄に言葉や読み方を入れるだけです。登録も支払いもありません。</p>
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
          <ContentImage src="/images/content/words.webp" alt="桜と星空の下で、光る恋愛用語の本を読むことりのイラスト" caption="言葉の意味を、ことりと一緒に" />
        </div>
        <p>
          検索は、ひらがなとカタカナの違いを気にせず使えます。意味の中の言葉でも探せるので、読み方がわからないときも試してみてください。
        </p>
      </Section>

      <Section id="ichiran" title={`恋愛用語${LOVE_WORDS.length}語の一覧`}>
        <p>
          一覧は、気持ち{LOVE_WORDS.filter((w) => w.category === "feeling").length}語、恋の状況
          {LOVE_WORDS.filter((w) => w.category === "situation").length}語、連絡・SNS
          {LOVE_WORDS.filter((w) => w.category === "message").length}語、おみくじ・暦
          {LOVE_WORDS.filter((w) => w.category === "omikuji").length}語の、合わせて{LOVE_WORDS.length}
          語です。どの言葉にも読み方とヒントがついています。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">カテゴリ</th>
              <th scope="col">語数</th>
              <th scope="col">例</th>
            </tr>
          </thead>
          <tbody>
            {WORD_CATEGORIES.map((c) => (
              <tr key={c.id}>
                <th scope="row">{c.label}</th>
                <td data-label="語数">{LOVE_WORDS.filter((w) => w.category === c.id).length}語</td>
                <td data-label="例">{CATEGORY_EXAMPLES[c.id]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>知りたい言葉が決まっているときは検索欄が早く、眺めたいときはカテゴリのボタンが便利です。</p>
      </Section>

      <Section id="kimochi" title="気持ちの言葉">
        <p>
          気持ちの言葉は、自分の心の動きに名前をつけるための{LOVE_WORDS.filter((w) => w.category === "feeling").length}
          語です。胸キュンの意味は、相手の言葉やしぐさに胸がきゅっとしめつけられるようにときめくことです。
        </p>
        <p>
          ときめきは期待やよろこびで心が高なる気持ちで、せつないは好きなのに思うようにいかない気持ちです。やきもちや未練も、責めるための言葉ではなく、今の気持ちを知るための名前です。
        </p>
      </Section>

      <Section id="jokyo" title="恋の状況の言葉">
        <p>
          恋の状況の言葉は、ふたりの関係が今どこにあるかを表す{LOVE_WORDS.filter((w) => w.category === "situation").length}
          語です。片思いは自分だけが好きな状態、両思いはおたがいに好きな状態を指します。
        </p>
        <p>
          脈ありは、相手にも好意がありそうな見こみを表す言葉です。友達以上恋人未満や駆け引き、マンネリのように、関係のあいまいさや変化を表す言葉もここに入ります。
        </p>
      </Section>

      <Section id="renraku" title="連絡・SNSの言葉">
        <p>
          連絡・SNSの言葉は、メッセージのやりとりで生まれた{LOVE_WORDS.filter((w) => w.category === "message").length}
          語です。既読スルーは読んだ表示がついているのに返事が来ないこと、未読スルーは読まれないまま返事がないことです。
        </p>
        <p>
          即レスはすぐ返事をすること、寝落ち通話は電話をつないだまま眠ってしまうまで話すことです。返事の速さだけで相手の気持ちは決まらないので、言葉の意味と気持ちの判定は分けて考えてください。
        </p>
      </Section>

      {/* id is omikuji-words, not omikuji: the おみくじ word card in the list
          above owns id="omikuji" (its DefinedTerm URL is /words#omikuji) */}
      <Section id="omikuji-words" title="おみくじ・暦の言葉">
        <p>
          おみくじ・暦の言葉は、恋みくじに出てくる{LOVE_WORDS.filter((w) => w.category === "omikuji").length}
          語です。大吉、中吉、小吉、吉、末吉、大凶は運勢を表し、順番は神社やお寺によって違うことがあります。
        </p>
        <p>
          六曜は大安、友引、先勝、先負、赤口、仏滅の六つで、日の吉凶を表す暦の考え方です。恋ことみくじでは、大安の日に大吉が出やすくなり、大大吉は大安やイベントの日にだけ出ることがあります。
        </p>
      </Section>

      <Section id="toha" title="恋愛用語とは？">
        <p>
          恋愛用語とは、恋の気持ちや関係、連絡の様子を短く表すために使われる言葉の集まりです。まとめて引けるものを恋愛用語集と呼び、このページもそのひとつです。
        </p>
        <p>
          辞書に載っていない新しい言葉も多いので、意味は使う人や場面で少しずつ変わります。ここでは、学校や日常の会話で出会う範囲の意味を、やさしい言葉で説明しています。
        </p>
        <p>
          ネットで見かける「キープ」は、恋人ではないけれど近い距離に置かれている状態を指す俗語です。人を予備のように扱う言い方でもあるので、相手を決めつける呼び名として使わないでください。恋愛用語を英語で探すときは、crush（片思い相手）などの単語が手がかりになりますが、意味は日本語の言葉とぴったり同じではありません。心理学の用語が混ざることもあるので、恋愛言葉の意味は場面と一緒に読むのが大切です。
        </p>
        <p>
          片思いのおしゃれな言い方を探す人もいますが、「愛恋」のような古い言い回しは日常会話ではあまり使いません。伝わりやすさを大切に、相手に合う言葉を選んでください。
        </p>
      </Section>

      <Section id="chigai" title="似た言葉のちがい">
        <p>
          似た言葉は、誰の気持ちを表すかで見分けるとわかりやすくなります。たとえば胸キュンは自分の気持ち、脈ありは相手の気持ちの見こみを表します。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">言葉</th>
              <th scope="col">表すもの</th>
            </tr>
          </thead>
          <tbody>
            {SIMILAR_ROWS.map(([word, meaning]) => (
              <tr key={word}>
                <th scope="row">{word}</th>
                <td data-label="表すもの">{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>既読スルーと未読スルーの違いは、読んだ表示がついているかどうかです。どちらも、それだけで相手の気持ちが決まる言葉ではありません。</p>
      </Section>

      <Section id="kimetsuke" title="言葉で決めつけないために">
        <p>
          言葉は、今の様子を整理するための目安で、相手の気持ちを当てる判定ではありません。既読スルーが続いても、忙しいだけのことも多くあります。
        </p>
        <p>
          脈ありかどうかも、一度の親切だけでは決められません。呼び名で相手や自分を決めつけず、実際のやりとりの中で少しずつ確かめることが大切です。
        </p>
      </Section>

      <Section id="gakko" title="中学生・高校生の使い方">
        <p>
          中学生や高校生でも、この辞典はそのまま使えます。大人の関係を表す言葉は載せていないので、友達と意味を見せ合っても大丈夫です。
        </p>
        <Bullets
          items={[
            "DMでは、住所や学校名などの個人情報を送らない",
            "寝落ち通話は楽しいけれど、睡眠の時間を大切にする",
            "SNSチェックで不安になる日は、アプリを閉じて休む",
          ]}
        />
        <p>言葉の意味がわかっても、相手をからかうために使うのはやめましょう。気持ちに名前がつくと、自分の心も少し落ち着きます。</p>
      </Section>

      <Section id="hoka" title="ほかのページとの使い分け">
        <p>
          言葉の意味を知りたいときはこのページ、相手のサインを整理したいときは
          <Link prefetch={false} href="/signs" className={linkCls}>
            脈ありサインチェック
          </Link>
          が向いています。大安の日を知りたいときは
          <Link prefetch={false} href="/calendar" className={linkCls}>
            大安カレンダー
          </Link>
          で確かめられます。
        </p>
        <p>
          恋みくじの言葉そのものを読みたいときは、
          <Link prefetch={false} href="/kotoba" className={linkCls}>
            恋みくじの言葉一覧
          </Link>
          に427通りが集まっています。意味を引く、サインを数える、日を見る、と目的で使い分けてください。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="words" />
    </div>
  );
}
