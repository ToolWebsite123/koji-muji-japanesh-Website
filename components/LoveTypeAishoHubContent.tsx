import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { LOVE_TYPE_LIST, loveTypeById } from "@/lib/love-type";
import { LOVE_TYPE_PAIRS, pairHref } from "@/lib/love-type-pairs";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";

// /love-type/aisho hub (PHASE 6): all 36 unordered love-type pairs.
// Targets 恋愛タイプ相性 only — 相性占い belongs to /aisho.

export const LOVE_TYPE_AISHO_TITLE = "恋愛タイプ相性｜8タイプ全36ペアの相性一覧（無料）｜恋ことみくじ";
export const LOVE_TYPE_AISHO_DESCRIPTION =
  "恋愛タイプ相性は、恋愛タイプ診断の8タイプ全36ペアの相性をまとめた無料の一覧です。同じタイプ同士も含め、ペアごとの良さ、すれ違いやすい点、会話のコツ、デートのヒントが読めます。登録不要です。";

const FAQ = [
  {
    q: "恋愛タイプ相性はどうやって見ますか？",
    a: "まず恋愛タイプ診断で自分のタイプを知り、気になる相手のタイプと組み合わせて、この一覧からペアを選んでください。相手のタイプが分からないときは、診断の質問を相手の立場で想像して答える方法もあります。",
  },
  {
    q: "同じタイプ同士の相性も読めますか？",
    a: "読めます。8タイプの同じタイプ同士8ペアも含め、全部で36ペアを用意しています。同じタイプ同士は分かり合える分、似た弱点も重なるので、その点も書いています。",
  },
  {
    q: "相性が悪いペアはありますか？",
    a: "悪いと決めつけるペアはありません。どのペアにも良さとすれ違いやすい点があり、違いを知ることが仲良くなるヒントになります。",
  },
  {
    q: "ふたり相性みくじとの違いは何ですか？",
    a: "恋愛タイプ相性は、タイプの組み合わせから関係の傾向を読むページです。ふたり相性みくじは、ふたりのニックネームで今日の相性を引く占いです。目的に合わせて使い分けてください。",
  },
  {
    q: "結果は当たりますか？",
    a: "タイプ相性は、関係を決めるものではありません。ふたりの関わり方を考えるための、やさしい目安として楽しんでください。",
  },
  {
    q: "無料で読めますか？",
    a: "無料です。登録も支払いもなく、36ペアすべて読めます。",
  },
  {
    q: "相手のタイプが分からないときはどうすればいいですか？",
    a: "無理に決めなくて大丈夫です。気になるペアをいくつか読んで、しっくりくる関わり方を探す楽しみ方もあります。友達と一緒に診断して見せ合うのもおすすめです。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function LoveTypeAishoHubContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://www.koimikujido-omikujido.com/" },
          { "@type": "ListItem", position: 2, name: "恋愛タイプ診断", item: "https://www.koimikujido-omikujido.com/love-type" },
          { "@type": "ListItem", position: 3, name: "恋愛タイプ相性", item: "https://www.koimikujido-omikujido.com/love-type/aisho" },
        ],
      },
      {
        "@type": "WebApplication",
        dateModified: CONTENT_UPDATED["love-type-aisho"],
        "@id": "https://www.koimikujido-omikujido.com/love-type/aisho#app",
        name: "恋愛タイプ相性（全36ペア）",
        url: "https://www.koimikujido-omikujido.com/love-type/aisho",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        description: LOVE_TYPE_AISHO_DESCRIPTION,
        isPartOf: { "@id": "https://www.koimikujido-omikujido.com/#website" },
      },
      {
        "@type": "ItemList",
        name: "恋愛タイプ相性 全36ペア",
        itemListElement: LOVE_TYPE_PAIRS.map((pair, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${loveTypeById(pair.a)?.name}×${loveTypeById(pair.b)?.name}`,
          url: `https://www.koimikujido-omikujido.com${pairHref(pair)}`,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="how-to-use" title="恋愛タイプ相性の見かた">
        <p>恋愛タイプ相性は、自分のタイプと相手のタイプの組み合わせを選ぶだけで読めます。</p>
        <ol className="grid gap-3">
          {[
            "恋愛タイプ診断で、自分のタイプを知ります。",
            "気になる相手のタイプを思い浮かべます（分からないときは想像で大丈夫です）。",
            "下の一覧から、ふたりのペアを選んで読みます。",
          ].map((text, i) => (
            <li key={text} className="flex items-start gap-4 rounded-card border border-line bg-surface p-4 leading-7">
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-display font-extrabold text-primary-text">
                {i + 1}
              </span>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <p>
          まだ自分のタイプが分からない方は、
          <Link href="/love-type" prefetch={false} className={linkCls}>恋愛タイプ診断</Link>
          からどうぞ。12問で、答えはどこにも送られません。
        </p>
      </Section>

      <Section id="pair-list" title="全36ペア一覧">
        <p>全36ペアは、同じタイプ同士8ペアと、違うタイプ同士28ペアの組み合わせです。</p>
        {LOVE_TYPE_LIST.map((type) => (
          <div key={type.id} className="flex flex-col gap-3">
            <h3 className="font-bold text-primary-text">{type.name}との相性</h3>
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {LOVE_TYPE_PAIRS.filter((pair) => pair.a === type.id).map((pair) => (
                <li key={pairHref(pair)}>
                  <Link
                    href={pairHref(pair)}
                    prefetch={false}
                    className="flex h-full flex-col gap-1 rounded-card border border-line bg-surface p-4 no-underline"
                  >
                    <span className="font-bold text-ink">
                      {loveTypeById(pair.a)?.name}×{loveTypeById(pair.b)?.name}
                    </span>
                    <span className="text-sm text-muted">{pair.catch}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Section>

      <Section id="same-type" title="同じタイプ同士の相性">
        <p>同じタイプ同士は、分かり合える分だけ、似た弱点も重なります。</p>
        <p>
          伝え方や距離感が同じなので、気持ちの確認で悩む場面は少なめです。一方で、どちらも苦手なことはふたりとも苦手なままになりやすいので、役割を交代する工夫が効きます。
        </p>
      </Section>

      <Section id="different-types" title="違うタイプ同士の相性">
        <p>違うタイプ同士は、違いを翻訳し合うことで強くなります。</p>
        <Bullets
          items={[
            "言葉で伝える人と、行動で伝える人：相手の形を愛情として受け取る",
            "行動派と見守り派：一歩出る役割と、待つ役割を交代する",
            "いつも一緒にいたい人と、自分の時間も大事な人：連絡の約束を小さく決める",
          ]}
        />
      </Section>

      <Section id="read-results" title="相性の読み方のコツ">
        <p>相性のページは、良さだけでなく、すれ違いやすい点まで読むのがコツです。</p>
        <p>
          どのペアにも、うまくいく関わり方と、気をつけたい場面があります。相手を変えようとするより、自分の関わり方を少し調整するヒントとして読んでください。
        </p>
      </Section>

      <Section id="with-aisho" title="ふたり相性みくじとの使い分け">
        <p>恋愛タイプ相性は傾向を読むページ、ふたり相性みくじは今日の相性を引く占いです。</p>
        <p>
          関係の関わり方を考えたいときはこの一覧を、今日のふたりの運勢を楽しみたいときは
          <Link href="/aisho" prefetch={false} className={linkCls}>ふたり相性みくじ</Link>
          を使ってみてください。
        </p>
      </Section>

      <Section id="enjoy-safely" title="楽しみながら読むために">
        <p>タイプ相性は、関係の未来を決めるものではありません。</p>
        <p>
          結果に一喜一憂しすぎず、相手との実際の会話や時間を大切にしてください。気持ちが苦しくなるときは、ページを閉じて、信頼できる人に話したり休んだりしてくださいね。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="love-type-aisho" />
    </div>
  );
}
