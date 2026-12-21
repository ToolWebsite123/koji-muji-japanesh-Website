import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { OG_DEFAULT } from "@/lib/og-manifest";
import { absoluteUrl, organizationNode, organizationRef } from "@/lib/seo";
import { STAR_SIGNS, compatibilityMark } from "@/lib/tanjoubi";
import TanjoubiCompatibility from "./TanjoubiCompatibility";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";

// /tanjoubi body written 2026-12-21 (PHASE 3). Sign texts are original
// writing in lib/tanjoubi.ts (same data the tool uses). Main keyword
// 誕生日占い, covering 恋愛. No accuracy claims: a gentle guide for fun.

export const TANJOUBI_TITLE =
  "誕生日占い｜星座で見る恋愛の傾向と相性（無料・登録なし）｜恋ことみくじ";
export const TANJOUBI_DESCRIPTION =
  "誕生日占いは、誕生日の月と日だけで12星座の恋愛の傾向とアドバイスが分かる無料の占いです。年は聞かず、入力は端末の中だけに保存されます。星座同士の相性表つきで、登録なしで楽しめます。";

const FAQ = [
  {
    q: "誕生日占いは無料で使えますか？",
    a: "はい、無料です。登録も支払いもなく、誕生日の月と日を選ぶだけで、あなたの星座の恋愛の傾向とアドバイスが読めます。",
  },
  {
    q: "生まれた年も必要ですか？",
    a: "必要ありません。このページでは月と日だけを使います。年を聞かないので、年齢が分かる情報は入力されません。",
  },
  {
    q: "入力した誕生日はどこへ送られますか？",
    a: "どこへも送られません。結果はブラウザの中で作られ、入力はこの端末の中だけに保存されます。「入力を消す」ボタンでいつでも消せます。",
  },
  {
    q: "同じ誕生日なら結果はいつも同じですか？",
    a: "はい、同じ誕生日ならいつ見ても同じ星座、同じ傾向とアドバイスが表示されます。ランダムに変わる占いではありません。",
  },
  {
    q: "星座の境目の日はどうなりますか？",
    a: "このページでは、一般的な星座の区切りで判定します。境目の日は年によって太陽の位置が少しずれるため、占いによって星座が変わる場合があります。楽しみながら読む目安としてください。",
  },
  {
    q: "相性表の記号はどう読めばいいですか？",
    a: "◎は同じ元素同士で空気が合いやすい組み合わせ、○は相性の良い元素同士、△は違いから学び合える組み合わせです。悪い相性という意味ではありません。",
  },
  {
    q: "相手との相性を詳しく見るにはどうすればいいですか？",
    a: "ふたりのニックネームで見る相性占いが、ふたり相性みくじのページにあります。生年月日は任意で、入力は端末の外に出ません。",
  },
  {
    q: "結果を信じすぎてしまったらどうすればいいですか？",
    a: "誕生日占いは楽しみながら読むやさしい目安で、性格や恋の結果を決めるものではありません。気持ちが苦しくなるときは、ページを閉じて休んだり、信頼できる人に話したりしてください。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function TanjoubiContent() {
  const url = absoluteUrl("/tanjoubi");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "誕生日占い", item: url },
        ],
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: "誕生日占い",
        description: TANJOUBI_DESCRIPTION,
        inLanguage: "ja",
        url,
        applicationCategory: "EntertainmentApplication",
        operatingSystem: "Web",
        image: absoluteUrl(OG_DEFAULT),
        dateModified: CONTENT_UPDATED.tanjoubi,
        author: organizationRef(),
        publisher: organizationRef(),
        isPartOf: { "@id": absoluteUrl("/#website") },
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      organizationNode(),
    ],
  };

  return (
    <div className="flex flex-col gap-12 pb-10 pt-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="how-to-use" title="誕生日占いの使いかた">
        <p>
          誕生日占いは、誕生日の月と日を選ぶだけで、12星座の中からあなたの星座と恋愛の傾向が分かる無料の占いです。年は聞かず、登録もありません。
        </p>
        <Bullets
          items={[
            "誕生日の月を選ぶ",
            "誕生日の日を選ぶ",
            "「恋の傾向を見る」を押す",
            "星座、恋の傾向、強み、アドバイスを読む",
          ]}
        />
        <p>
          入力はこの端末の中だけに保存され、サーバーへ送られることはありません。同じ誕生日なら、いつ見ても同じ結果が表示されます。
        </p>
      </Section>

      <Section id="love-tendency" title="星座で見る恋愛の傾向">
        <p>
          星座ごとに、恋の進め方や大切にしたいものにはそれぞれの色があります。ここでは12星座すべての恋愛の傾向をまとめました。
        </p>
        <p>
          自分の星座だけでなく、気になる人の星座も読んでみると、相手のペースや喜ぶ言葉を想像するきっかけになります。ただし、星座は性格を決めるものではなく、楽しみながら読む目安です。
        </p>
      </Section>

      <Section id="sign-meanings" title="12星座の恋愛傾向とアドバイス">
        <p>
          12星座すべての恋愛の傾向、強み、気をつけたいこと、アドバイスをまとめました。ツールで表示される結果と同じ文章です。
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {STAR_SIGNS.map((sign) => (
            <article
              key={sign.id}
              id={`sign-${sign.id}`}
              className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
            >
              <h3 className="font-display text-lg font-extrabold">
                <span aria-hidden="true" className="mr-2">{sign.symbol}</span>
                {sign.name}
                <span className="ml-2 text-sm font-bold text-muted">
                  {sign.dates}・{sign.elementName}の星座
                </span>
              </h3>
              <p className="font-bold text-primary-text">{sign.keyword}</p>
              <p className="leading-8">{sign.tendency}</p>
              <p className="leading-8">
                <span className="font-bold text-primary-text">恋の強み：</span>
                {sign.strength}
              </p>
              <p className="leading-8">
                <span className="font-bold text-primary-text">気をつけたいこと：</span>
                {sign.caution}
              </p>
              <p className="leading-8">
                <span className="font-bold text-primary-text">恋のアドバイス：</span>
                {sign.advice}
              </p>
            </article>
          ))}
        </div>
      </Section>

      <Section id="elements" title="火・地・風・水の4つの元素">
        <p>
          12星座は、火・地・風・水の4つの元素に分けられます。同じ元素同士は空気が合いやすく、火と風、地と水も相性の良い組み合わせとされます。
        </p>
        <Bullets
          items={[
            "火の星座（牡羊座・獅子座・射手座）：情熱と行動力",
            "地の星座（牡牛座・乙女座・山羊座）：誠実さと安定感",
            "風の星座（双子座・天秤座・水瓶座）：言葉と自由な発想",
            "水の星座（蟹座・蠍座・魚座）：共感と優しさ",
          ]}
        />
      </Section>

      <Section id="compatibility" title="星座同士の相性表">
        <p>
          星座同士の相性は、元素の組み合わせで読むのが基本です。◎は同じ元素、○は相性の良い元素同士、△は違いから学び合える組み合わせを表します。
        </p>
        {/* Phones: sign picker + grouped cards, never a sideways-scrolling
            table. md and up: the full 12x12 table, unchanged. */}
        <TanjoubiCompatibility />
        <div className="table-scroll hidden min-w-0 md:block md:max-w-full">
          <table className="w-full min-w-[560px] border-collapse text-center">
            <caption className="sr-only">12星座同士の相性表</caption>
            <thead>
              <tr>
                <th scope="col" className="border border-line bg-surface p-2">星座</th>
                {STAR_SIGNS.map((sign) => (
                  <th key={sign.id} scope="col" className="border border-line bg-surface p-2">
                    <span aria-hidden="true">{sign.symbol}</span>
                    <span className="sr-only">{sign.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STAR_SIGNS.map((row) => (
                <tr key={row.id}>
                  <th scope="row" className="border border-line bg-surface p-2 text-left">
                    {row.name}
                  </th>
                  {STAR_SIGNS.map((col) => (
                    <td key={col.id} className="border border-line p-2" aria-label={`${row.name}と${col.name}は${compatibilityMark(row, col)}`}>
                      {compatibilityMark(row, col)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          △は悪い相性ではありません。違う元素同士は、お互いにない視点を教えてくれる組み合わせです。ふたりの相性をニックネームで楽しく見たいときは、
          <Link prefetch={false} href="/aisho" className={linkCls}>
            ふたり相性みくじ
          </Link>
          も使えます。
        </p>
      </Section>

      <Section id="birthday-boundary" title="星座の境目の日について">
        <p>
          星座の境目の日は、年によって太陽の位置が少しずれるため、占いによって星座が変わる場合があります。このページでは一般的な区切りで判定しています。
        </p>
        <p>
          境目の日に生まれた方は、隣の星座の文章も読んでみてください。どちらにも心に重なる部分が見つかるかもしれません。
        </p>
      </Section>

      <Section id="enjoy-safely" title="安心して楽しむために">
        <p>
          誕生日占いは、楽しみながら読むやさしい目安です。星座で性格や恋の結果が決まるわけではなく、相手を判断するためのものでもありません。
        </p>
        <p>
          毎日の恋の言葉は
          <Link prefetch={false} href="/" className={linkCls}>
            恋みくじ
          </Link>
          でも受け取れます。誕生日占いと合わせて、気分に合わせて楽しんでください。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <p>誕生日占いについて、よく聞かれる質問をまとめました。</p>
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="tanjoubi" />
    </div>
  );
}
