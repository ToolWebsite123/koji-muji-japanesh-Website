import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { OPERATOR, SITE_NAME } from "@/lib/site";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: `運営者情報｜${SITE_NAME}`,
  description: `${SITE_NAME}の運営者と、サイトに込めた思いについて。`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <LegalPage title="運営者情報" showUpdated={false}>
      <h2>サイトについて</h2>
      <p>
        {SITE_NAME}は、恋に悩んだり、少しだけ背中を押してほしかったりする日に、そっと寄りそう言葉を届ける無料の恋みくじです。
      </p>
      <p>
        片思い、返信待ち、復縁したい気持ちなど、いまの恋の状況にあわせたメッセージと、今日すぐにできる小さな行動を一緒にお届けします。結果がどうであっても、読んだあとに少し気持ちが軽くなることを大切にしています。
      </p>

      <h2>できること</h2>
      <ul>
        <li>一日ひとつの恋みくじ（毎朝4時に切り替わります）</li>
        <li>相性診断、脈あり診断、恋愛タイプ診断、片思い・復縁の恋みくじ</li>
        <li>大安カレンダー、恋愛用語辞典、印刷できる恋みくじ</li>
        <li>匿名で読める・書ける、みんなの恋の声</li>
      </ul>
      <p>
        どの機能も無料で、会員登録もありません。現在、広告も掲載していません。結果は未来を約束するものではなく、楽しむための目安です。
      </p>

      <h2>大切にしていること</h2>
      <ul>
        <li>無料で、登録なしで、すぐに使えること</li>
        <li>本名や連絡先を入力しなくても楽しめること</li>
        <li>不安をあおる言葉ではなく、前向きになれる言葉を届けること</li>
        <li>メッセージは、恋ことみくじのために用意したオリジナルであること</li>
      </ul>

      <h2>運営者</h2>
      <p>
        {SITE_NAME}は、{OPERATOR.name}が{OPERATOR.country}
        から運営しています。恋みくじの言葉や解説を用意し、内容を確認しているのは
        {/* TODO(owner): fill in who writes/checks the messages; no name is
            recorded in the code yet, so none is invented here. */}
        【TODO：作成者・確認者を記入】です。ご連絡は
        <Link href="/contact" prefetch={false}>
          お問い合わせフォーム
        </Link>
        からお願いします。
      </p>
      <table>
        <tbody>
          <tr>
            <th scope="row">サイト名</th>
            <td>{SITE_NAME}</td>
          </tr>
          <tr>
            <th scope="row">運営者</th>
            <td>{OPERATOR.name}</td>
          </tr>
          <tr>
            <th scope="row">運営国</th>
            <td>{OPERATOR.country}</td>
          </tr>
          <tr>
            <th scope="row">メッセージの作成・確認</th>
            <td>【TODO：作成者・確認者を記入】</td>
          </tr>
          <tr>
            <th scope="row">開設</th>
            <td>{OPERATOR.established}</td>
          </tr>
          <tr>
            <th scope="row">料金</th>
            <td>無料</td>
          </tr>
          <tr>
            <th scope="row">お問い合わせ</th>
            <td>
              <Link href="/contact" prefetch={false}>
                お問い合わせフォーム
              </Link>
            </td>
          </tr>
        </tbody>
      </table>
    </LegalPage>
  );
}
