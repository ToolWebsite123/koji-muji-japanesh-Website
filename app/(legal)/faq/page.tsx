import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `よくある質問｜${SITE_NAME}`,
  description: `${SITE_NAME}の使いかた、1日にひける回数、大大吉、履歴の引き継ぎなど、よくある質問にお答えします。`,
  alternates: { canonical: "/faq" },
};

// `a` is plain text (also used for Google's FAQ structured data); `extra` adds links on the page only
const FAQ: { q: string; a: string; extra?: React.ReactNode }[] = [
  {
    q: "無料で使えますか？",
    a: "はい、すべて無料です。会員登録も必要ありません。",
  },
  {
    q: "1日に何回ひけますか？",
    a: "恋みくじは1日1回です。毎朝4時に新しいみくじに切り替わります。同じ日にもう一度ひこうとすると、その日の結果が表示されます。",
  },
  {
    q: "「大大吉」とは何ですか？",
    a: "大安の日や、バレンタイン・七夕・クリスマスなどの特別な日にだけ、ごくまれに出る特別なみくじです。1日に出る数にも限りがあります。",
  },
  {
    q: "大安とは何ですか？",
    a: "大安は「六曜」と呼ばれる暦の考えかたのひとつで、「大いに安し」という意味から、何をするにもよい日とされています。大安の日は「大吉」が少し出やすくなります。",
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
    q: "アニメーションや振動を止めたいです。",
    a: "恋みくじをひく前の画面で「演出をオフにする」にチェックを入れてください。端末で「視差効果を減らす」「動きを減らす」をオンにしている場合は、自動でオフになります。",
  },
  {
    q: "「大凶」が出てしまいました…。",
    a: "大凶は、悪いことが起きるという意味ではありません。今日は少し立ち止まって、気をつけたいことを教えてくれるメッセージです。ラッキーアクションも参考にしてみてください。",
  },
  {
    q: "結果は当たりますか？",
    a: "恋みくじは、気持ちを前向きにするためのエンターテインメントです。未来を約束するものではないので、大切なことはご自身の気持ちを大事にして決めてください。",
  },
];

export default function FaqPage() {
  // Structured data so search engines can understand the Q&A (SEO)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <LegalPage title="よくある質問" showUpdated={false}>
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

      <h2>解決しないときは</h2>
      <p>
        ここにない質問は、<Link href="/contact" prefetch={false}>お問い合わせフォーム</Link>からお気軽にどうぞ。
      </p>
    </LegalPage>
  );
}
