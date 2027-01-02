import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

export const metadata: Metadata = withSeo("/external", {
  title: `外部送信ポリシー｜${SITE_NAME}`,
  description: `${SITE_NAME}から外部の事業者へ送信される情報と、その送信先・目的についての公表です（電気通信事業法の外部送信規律にもとづきます）。`,
  alternates: { canonical: "/external" },
});

// PRD Section 15: 電気通信事業法 外部送信規律.
// F9 (ads + analytics) must add a row to TAGS for every new tag (GA4, AdSense, consent tool).
type Tag = { name: string; company: string; data: string; purpose: string; policy: string };
const TAGS: Tag[] = [
  {
    name: "Google Analytics 4（同意いただいた場合のみ動作）",
    company: "Google LLC",
    data: "Cookie等の識別子、閲覧ページURL、利用状況イベント（恋みくじの結果種別・反応・シェア操作、投稿したかどうか、相性みくじの結果の種類など。ニックネーム・投稿の本文・名前などは送信しません）",
    purpose: "サイトの利用状況を把握し、機能やメッセージを改善するため",
    policy: "https://policies.google.com/privacy",
  },
  {
    name: "Cloudflare Turnstile（みんなの声ボード・みんなの恋の声・みんなの恋ことばの投稿フォームと、お問い合わせフォームのみ）",
    company: "Cloudflare, Inc.",
    data: "IPアドレス、ブラウザの種類や設定などの端末の情報、ページ上での操作に関する情報",
    purpose: "ロボットによる大量投稿や迷惑な送信を防ぐため",
    policy: "https://www.cloudflare.com/turnstile-privacy-policy/",
  },
];

export default function ExternalPage() {
  return (
    <LegalPage
      title="外部送信ポリシー"
      lead="電気通信事業法の外部送信規律にもとづき、利用者の端末から外部の事業者へ送信される情報を公表します。"
      path="/external"
      description={`${SITE_NAME}から外部の事業者へ送信される情報と、その送信先・目的についての公表です（電気通信事業法の外部送信規律にもとづきます）。`}
    >
      <h2 id="sec-1">1. 現在の外部送信</h2>
      {TAGS.length === 0 ? (
        <p>
          現在、本サービスには、利用者の端末から外部の事業者へ情報を自動的に送信するプログラム（アクセス解析や広告のタグなど）は設置していません。文字のフォントも本サービスのサーバーから配信しています。
        </p>
      ) : (
        TAGS.map((t) => (
          <table key={t.name}>
            <tbody>
              <tr>
                <th scope="row">サービス名</th>
                <td>{t.name}</td>
              </tr>
              <tr>
                <th scope="row">送信先の事業者</th>
                <td>{t.company}</td>
              </tr>
              <tr>
                <th scope="row">送信される情報</th>
                <td>{t.data}</td>
              </tr>
              <tr>
                <th scope="row">利用目的</th>
                <td>{t.purpose}</td>
              </tr>
              <tr>
                <th scope="row">送信先のプライバシーポリシー</th>
                <td>
                  <a href={t.policy} target="_blank" rel="noopener noreferrer">
                    {t.policy}
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        ))
      )}

      <p>
        みんなの恋ことば（利用者が書いた恋みくじの言葉）の投稿フォームでも、迷惑な投稿を防ぐため Cloudflare Turnstile を使います。投稿された言葉やニックネーム自体は外部の事業者へ送信せず、本サービスのサーバーに保存します。保存する内容と保存期間は、<Link href="/privacy" prefetch={false}>プライバシーポリシー</Link>の第1項・第3項をご確認ください。
      </p>

      <h2 id="sec-2">2. シェアボタンについて</h2>
      <p>
        結果ページの「LINEで送る」「Xでポスト」は、ボタンを押したときにだけ LINE または X のページを開くリンクです。ページを開いただけで、これらの事業者に情報が送られることはありません。ボタンを押した後の情報の扱いは、各事業者のプライバシーポリシーにしたがいます。
      </p>

      <h2 id="sec-3">3. 今後の変更</h2>
      <p>
        アクセス解析や広告などのしくみを新しく導入するときは、導入前にこのページを更新し、送信される情報・送信先・利用目的をお知らせします。
      </p>
      <p>
        本サービス自体での情報の扱いは、<Link href="/privacy" prefetch={false}>プライバシーポリシー</Link>をご確認ください。
      </p>
    </LegalPage>
  );
}
