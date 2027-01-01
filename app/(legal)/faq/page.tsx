import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { CONTENT_UPDATED, formatContentDate } from "@/lib/content-dates";
import { KIKKYO_ODDS } from "@/lib/draw";
import { MESSAGE_ORIGIN } from "@/lib/message-origin";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { REPORTS_TO_HIDE } from "@/lib/ugc";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// withSeo adds canonical + og:url/og:title/og:description + twitter tags
export const metadata: Metadata = withSeo("/faq", {
  title: `よくある質問｜${SITE_NAME}`,
  description: `${SITE_NAME}の使いかた、1日にひける回数、大大吉、履歴の引き継ぎなど、よくある質問にお答えします。`,
}, OG_PAGES["faq"]);

// `a` is plain text (also used for Google's FAQ structured data); `extra` adds links on the page only
const FAQ: { q: string; a: string; extra?: React.ReactNode }[] = [
  {
    q: "無料で使えますか？",
    a: "はい、すべての機能が無料です。会員登録やログインもありません。お金を払うと見られる結果や、鍵のかかった内容もありません。",
    extra: (
      <>
        くわしくは<Link href="/about-mikuji" prefetch={false}>恋ことみくじのしくみ</Link>をご覧ください。
      </>
    ),
  },
  {
    q: "AIで占っていますか？",
    a: `いいえ。結果は、コンピューターの乱数と、入力してくれた恋の状況から選んでいます。${MESSAGE_ORIGIN}`,
  },
  {
    q: "1日に何回ひけますか？",
    a: "恋みくじは1日1回です。毎朝4時に新しいみくじに切り替わります。同じ日にもう一度ひこうとすると、その日の結果が表示されます。",
  },
  {
    q: "どんな運勢がありますか？",
    a: `大吉・中吉・小吉・吉・末吉・大凶の6つと、特別な日にだけ出ることがある大大吉です。ふだんの日に大凶が出るのは${KIKKYO_ODDS.normal.daikyo}%ほどです。`,
    extra: (
      <>
        くわしい割合は<Link href="/about-mikuji#odds" prefetch={false}>恋ことみくじのしくみ</Link>にのせています。
      </>
    ),
  },
  {
    q: "「大大吉」とは何ですか？",
    a: "大安の日や、バレンタイン・七夕・クリスマスなどの特別な日にだけ、ごくまれに出る特別なみくじです。1日に出る数にも限りがあります。",
  },
  {
    q: "大安とは何ですか？",
    a: "大安は「六曜」と呼ばれる暦の考えかたのひとつで、「大いに安し」という意味から、何をするにもよい日とされています。大安の日は「大吉」がぐっと出やすくなります。",
  },
  {
    q: "ニックネームや恋の状況は、ほかの人に見られますか？",
    a: "結果ページは、URLを知っている人なら見ることができます。見られたくない場合は、ひく前に「ぼかしモード」をオンにすると、ニックネームと恋の状況がぼかして表示されます。性別や年代はサーバーに保存しません。",
    extra: (
      <>
        詳しくは<Link href="/privacy" prefetch={false}>プライバシーポリシー</Link>をご覧ください。
      </>
    ),
  },
  {
    q: "本名を入れても大丈夫ですか？",
    a: "本名や学校名、連絡先などは入力しないでください。ニックネームだけで楽しめるように作っています。",
  },
  {
    q: "履歴はどこに保存されますか？",
    a: "履歴は、お使いの端末（ブラウザ）の中に最新100件まで保存されます。ブラウザのデータを消すと履歴も消えるのでご注意ください。",
  },
  {
    q: "機種変更をしても履歴を引き継げますか？",
    a: "履歴ページの「バックアップコードを作る」でコードを発行し、新しい端末の履歴ページでそのコードを入力すると引き継げます。コードは30日間使えます。",
    extra: (
      <>
        <Link href="/history" prefetch={false}>履歴ページを開く</Link>
      </>
    ),
  },
  {
    q: "結果を友だちに見せたいです。",
    a: "結果ページの「LINEで送る」「Xでポスト」からシェアできます。「ストーリー画像」や「待ち受け画像」を保存して、Instagramのストーリーやスマホの待ち受けに使うこともできます。",
  },
  {
    q: "アニメーションを止めたいです。",
    a: "恋みくじをひく前の画面で「演出をオフにする」にチェックを入れると、ことりと恋文のアニメーションなしで、すぐに結果が表示されます。演出の途中でも「スキップ」で飛ばせます。端末で「視差効果を減らす」「動きを減らす」をオンにしている場合は、自動でオフになります。",
  },
  {
    q: "「大凶」が出てしまいました…。",
    a: "大凶は、悪いことが起きるという意味ではありません。今日は少し立ち止まって、気をつけたいことを教えてくれるメッセージです。ラッキーアクションも参考にしてみてください。",
  },
  {
    q: "投稿すると、すぐに公開されますか？",
    a: "いいえ。みんなの声ボード、みんなの恋の声、みんなの恋ことばへの投稿は、運営者が内容を確認してから公開します。確認中のあいだは、投稿したあなたの端末にだけ「確認中」として表示されます。承認された恋ことばは、みんなの恋ことば一覧と、言葉ごとのページに公開されます。",
  },
  {
    q: "自分の投稿を消したいです。",
    a: "会員登録のしくみがないため、画面から直接は消せません。お問い合わせフォームから、投稿の内容とおおよその日時（公開された恋ことばはそのページのURLでも構いません）を教えてください。確認して削除します。",
    extra: <Link href="/contact" prefetch={false}>お問い合わせフォームへ</Link>,
  },
  {
    q: "気になる投稿を見つけました。",
    a: `投稿の「報告」ボタンから理由を選んで送ってください。報告が${REPORTS_TO_HIDE}件集まった投稿は自動で非表示になり、運営者が確認します。`,
  },
  {
    q: "結果は当たりますか？",
    a: "恋みくじは、気持ちを前向きにするためのエンターテインメントです。未来を約束するものではないので、大切なことはご自身の気持ちを大事にして決めてください。「当たる」とうたう占いもありますが、恋ことみくじでは、そういう約束はしません。",
  },
  {
    q: "結果はどうやって決まっているのですか？",
    a: "まずコンピューターの乱数で運勢を決め、それから、入力してくれた恋の状況に合う言葉の中から、最近出ていないものを選んでいます。あなたの未来を見ているわけではなく、偶然と、言葉の選びかたで決まっています。割合は「恋ことみくじのしくみ」にのせています。",
    extra: (
      <>
        <Link href="/about-mikuji#odds" prefetch={false}>運勢の割合を見る</Link>
      </>
    ),
  },
  {
    q: "まるで自分のことを言われているみたいに感じます。なぜですか？",
    a: "恋の悩みには、多くの人に共通する気持ちがあります。そのため、言葉が今の自分の気持ちに重なって、「当たっている」と感じやすくなります。それは、あなたが自分の気持ちと向き合っている証拠でもあります。心に残った言葉は、ヒントとして受け取ってください。",
  },
  {
    q: "結果がよかったら、告白してもいいですか？",
    a: "結果だけで決めるのはおすすめしません。告白は、相手との関係や、自分の気持ちの準備が整っているかどうかで決めるものです。よい結果は「勇気の後押し」、よくない結果は「少し待って整える時間」として受け取って、大切な判断は自分の気持ちを大事にしてください。",
  },
  {
    q: "悪い結果が出ました。引き直してもいいですか？",
    a: "恋みくじは1日1回で、毎朝4時に切り替わります。悪い結果は「悪いことが起きる」という意味ではなく、「今日は立ち止まって整える日」というメッセージです。結果ページの深呼吸やラッキーアクションを試して、明日の恋文を待ってみてください。",
  },
];

export default function FaqPage() {
  // Structured data so search engines can understand the Q&A (SEO)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    dateModified: CONTENT_UPDATED["faq"],
    mainEntity: FAQ.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <LegalPage title="よくある質問" updated={formatContentDate(CONTENT_UPDATED["faq"])}>
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="mt-6 flex flex-col gap-3">
        {FAQ.map(({ q, a, extra }) => (
          <details key={q} className="group rounded-card border border-line bg-surface">
            <summary className="tap flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-bold [&::-webkit-details-marker]:hidden">
              <span>
                <span className="mr-2 font-display text-primary-text">Q.</span>
                {q}
              </span>
              <span aria-hidden="true" className="shrink-0 text-primary-text transition-transform group-open:rotate-45">
                ＋
              </span>
            </summary>
            <div className="border-t border-line px-4 pb-4">
              <p>{a}</p>
              {extra && <p>{extra}</p>}
            </div>
          </details>
        ))}
      </div>

      <h2 id="still-unsolved">解決しないときは</h2>
      <p>
        ここにない質問は、<Link href="/contact" prefetch={false}>お問い合わせフォーム</Link>からお気軽にどうぞ。
      </p>
    </LegalPage>
  );
}
