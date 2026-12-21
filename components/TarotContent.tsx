import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { OG_DEFAULT } from "@/lib/og-manifest";
import { absoluteUrl } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { TAROT_CARDS } from "@/lib/tarot";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";
import TarotCardArt from "./TarotCardArt";

// /tarot body written 2026-12-21 (PHASE 2). Card meanings are original
// writing in lib/tarot.ts (same data the tool draws from, so the list below
// always matches the results). Main keyword 恋愛タロット, also covering
// 片思いタロット and 相手の気持ち. No accuracy claims: the page says
// plainly that tarot here is a gentle guide for fun.

export const TAROT_TITLE = "恋愛タロット｜片思いと相手の気持ちを1枚・3枚で引く無料タロット｜恋ことみくじ";
export const TAROT_DESCRIPTION =
  "恋愛タロットは、大アルカナ22枚から今日の恋のカードを引く無料のタロットです。片思いタロットとして1枚引き、相手の気持ちをみる3枚引きができ、全22枚の正位置・逆位置の意味も読めます。登録なしで楽しめます。";

const FAQ = [
  {
    q: "恋愛タロットは無料で引けますか？",
    a: "はい、無料です。登録も支払いもなく、1枚引きと3枚引きのどちらも何度でも引けます。結果はブラウザの中で作られ、入力した内容がサーバーへ送られることはありません。",
  },
  {
    q: "片思いタロットとしては、どちらの引き方がおすすめですか？",
    a: "片思いのときは、まず1枚引きで今日の自分の気持ちを整えるのがおすすめです。相手との関係をゆっくり考えたい日は、相手の気持ちをみる3枚引きも使えます。",
  },
  {
    q: "相手の気持ちは本当に分かりますか？",
    a: "タロットで相手の本心が確実に分かるわけではありません。このページの3枚引きは、相手の今日の気分やあなたへの見え方を想像するきっかけとして読む、やさしい目安です。",
  },
  {
    q: "逆位置が出たら悪い結果ですか？",
    a: "悪い結果ではありません。逆位置は、そのカードの力が少し内側に向いている、という読み方をします。このサイトでは、逆位置も前向きな助言として書いています。",
  },
  {
    q: "死神や悪魔、塔のカードが出たらどうすればいいですか？",
    a: "怖がる必要はありません。このサイトでは、死神は区切りと新しい始まり、悪魔は執着に気づくこと、塔は気づきと立て直しとして、やさしい言葉で解説しています。",
  },
  {
    q: "何回まで引いていいですか？",
    a: "回数の決まりはありません。ただ、結果が気に入らないからと何度も引き直すと、言葉を受け取りにくくなります。1日に1回から数回までが、楽しみやすい目安です。",
  },
  {
    q: "カードの意味はどこで読めますか？",
    a: "このページの下にある「大アルカナ22枚の意味」に、全22枚の正位置と逆位置の意味をまとめています。引いたカードの名前で探してみてください。",
  },
  {
    q: "タロットの結果を信じすぎてしまったらどうすればいいですか？",
    a: "結果は未来を決めるものではないので、楽しみながら読む範囲で大丈夫です。気持ちが苦しくなるときは、カードを閉じて、信頼できる人に話したり、休んだりしてください。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function TarotContent() {
  const url = absoluteUrl("/tarot");
  const org = {
    "@type": "Organization",
    "@id": absoluteUrl("/#org"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icons/icon-512.png"),
    contactPoint: { "@type": "ContactPoint", url: absoluteUrl("/contact") },
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "恋愛タロット", item: url },
        ],
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: "恋愛タロット",
        description: TAROT_DESCRIPTION,
        inLanguage: "ja",
        url,
        applicationCategory: "EntertainmentApplication",
        operatingSystem: "Web",
        image: absoluteUrl(OG_DEFAULT),
        dateModified: CONTENT_UPDATED.tarot,
        author: org,
        publisher: org,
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
    ],
  };

  return (
    <div className="flex flex-col gap-12 pb-10 pt-4">
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="how-to-draw" title="恋愛タロットの引き方">
        <p>
          恋愛タロットは、気になる人のことを思い浮かべてカードを引く、無料の恋の占いです。このページでは大アルカナ22枚だけを使い、登録なしで引けます。
        </p>
        <Bullets
          items={[
            "心の中で気になる人のことを思い浮かべる",
            "1枚引き（今日の恋）か、3枚引き（相手の気持ち）を選ぶ",
            "「カードを引く」ボタンを押す",
            "カードの意味と、今日の小さな一歩を読む",
          ]}
        />
        <p>
          結果はブラウザの中で作られるので、名前や誕生日などの入力は不要です。引いたカードは未来を決めるものではなく、今の気持ちを整えるためのやさしい目安として読んでください。
        </p>
      </Section>

      <Section id="one-card" title="1枚引き（今日の恋）">
        <p>
          1枚引きは、今日の恋の空気をひとつのカードで受け取る引き方です。朝や出かける前に引いて、今日の小さな一歩をひとつ決めるのに向いています。
        </p>
        <p>
          カードには正位置と逆位置があり、どちらも前向きな助言として書いています。結果が気に入らない日は、無理に信じなくて大丈夫です。言葉の中で、今の自分に重なる部分だけを受け取ってください。
        </p>
      </Section>

      <Section id="three-card" title="3枚引き（相手の気持ち）">
        <p>
          3枚引きは、相手の気持ちを三つの角度から想像する引き方です。左から「相手の今日の気分」「あなたへの見え方」「あなたの次の一歩」の順にカードが並びます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">位置</th>
              <th scope="col">読むこと</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">相手の今日の気分</th>
              <td data-label="読むこと">相手が今日どんな気持ちで過ごしているかの想像のヒントです。</td>
            </tr>
            <tr>
              <th scope="row">あなたへの見え方</th>
              <td data-label="読むこと">あなたの言動が、相手にどう映っているかの目安です。</td>
            </tr>
            <tr>
              <th scope="row">あなたの次の一歩</th>
              <td data-label="読むこと">これから自分にできる小さな行動の助言です。</td>
            </tr>
          </tbody>
        </table>
        <p>
          相手の本心が確実に分かるわけではないので、三枚を並べて「こうかもしれない」と想像を広げる読み方がおすすめです。最後の一枚の小さな一歩だけでも、今日の行動に取り入れてみてください。
        </p>
      </Section>

      <Section id="kataomoi-tarot" title="片思いタロットとしての楽しみ方">
        <p>
          片思いタロットは、相手の気持ちを当てるためではなく、自分の気持ちを整えるために引くのがおすすめです。片思いの日々は、返信の速さや一言の意味を考えすぎて疲れてしまうことがあります。
        </p>
        <p>
          そんな日は1枚引きで、今日の自分への言葉を受け取ってみてください。片思い中の今日の言葉は
          <Link prefetch={false} href="/kataomoi" className={linkCls}>
            片思い占い
          </Link>
          でも引けますし、相手のサインを確かめたいときは
          <Link prefetch={false} href="/signs" className={linkCls}>
            脈ありサインチェック
          </Link>
          も使えます。
        </p>
      </Section>

      <Section id="partner-feelings" title="相手の気持ちを考えるときの読み方">
        <p>
          相手の気持ちは、カードだけで決めつけない読み方が大切です。タロットは想像のきっかけであり、実際の相手の言葉や行動が何よりの手がかりになります。
        </p>
        <Bullets
          items={[
            "カードの言葉と、実際の相手の言動を比べてみる",
            "良い結果の日は、素直にうれしさを受け取る",
            "重く感じる結果の日は、今日の小さな一歩だけを見る",
            "相手を試すような行動の理由にしない",
          ]}
        />
        <p>
          気持ちが揺れる日は、結果を何度も引き直すより、少し時間を置いてから読み返すほうが落ち着きます。
        </p>
      </Section>

      <Section id="reversed-cards" title="逆位置の意味">
        <p>
          逆位置は、カードが逆さまに出ることで、その力が内側に向いていると読む方法です。悪い結果という意味ではありません。
        </p>
        <p>
          たとえば太陽の逆位置は「元気が出にくい日でも休んで大丈夫」、月の逆位置は「もやもやが晴れていく流れ」と読めます。このサイトの逆位置はすべて、責める言葉ではなく、やさしい助言として書いています。死神・悪魔・塔のような強い名前のカードも、区切りや気づきとして前向きに解説しています。
        </p>
      </Section>

      <Section id="card-meanings" title="大アルカナ22枚の意味">
        <p>
          大アルカナ22枚すべての、正位置と逆位置の恋の意味をまとめました。引いたカードの名前で探して、結果と一緒に読み返してみてください。
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TAROT_CARDS.map((card) => (
            <article key={card.id} id={`card-${card.id}`} className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-5">
              <TarotCardArt card={card} />
              <h3 className="font-display text-lg font-extrabold">
                {card.numeral} {card.name}
                <span className="ml-2 text-sm font-bold text-muted">{card.keyword}</span>
              </h3>
              <p className="leading-8"><span className="font-bold text-primary-text">正位置：</span>{card.upright}</p>
              <p className="leading-8"><span className="font-bold text-primary-text">逆位置：</span>{card.reversed}</p>
              <p className="leading-8"><span className="font-bold text-primary-text">今日の小さな一歩：</span>{card.action}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section id="reading-tips" title="読み方のコツ">
        <p>
          タロットは、言葉の中で今の自分に重なる部分をひとつ見つける読み方がおすすめです。全部をそのまま受け取る必要はありません。
        </p>
        <Bullets
          items={[
            "引く前に、聞きたいことをひとつに絞る",
            "カードの絵とキーワードから、最初に浮かんだ印象を大切にする",
            "意味の文章で、心に残った一文だけを今日のヒントにする",
            "結果をスクリーンショットして、数日後に読み返す",
          ]}
        />
        <p>
          毎日の恋の言葉は
          <Link prefetch={false} href="/" className={linkCls}>
            恋みくじ
          </Link>
          でも受け取れます。タロットとおみくじ、気分に合わせて楽しんでください。
        </p>
      </Section>

      <Section id="enjoy-safely" title="安心して楽しむために">
        <p>
          恋愛タロットは、楽しみながら読むやさしい目安です。結果で自分の価値を決めたり、相手を試したりするためのものではありません。
        </p>
        <p>
          気持ちが苦しくなるときは、カードを閉じて休んでください。信頼できる友達や家族、先生に話すことも大切な選択です。あなたの恋は、カードの結果ひとつで決まるものではありません。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <p>恋愛タロットについて、よく聞かれる質問をまとめました。</p>
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="tarot" />
    </div>
  );
}
