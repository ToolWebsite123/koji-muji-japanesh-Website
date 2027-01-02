import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { MESSAGE_ORIGIN } from "@/lib/message-origin";
import { withSeo } from "@/lib/seo";
import { OPERATOR, SITE_NAME } from "@/lib/site";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// withSeo adds canonical + og:url/og:title/og:description + twitter tags
export const metadata: Metadata = withSeo("/about", {
  title: `運営者情報｜${SITE_NAME}`,
  description: `${SITE_NAME}の運営者情報と、無料の恋愛おみくじを届けるうえで大切にしている考え方、コンテンツの作りかたについて紹介します。`,
});

export default function AboutPage() {
  return (
    <LegalPage title="運営者情報" path="/about" description={`${SITE_NAME}の運営者情報と、無料の恋愛おみくじを届けるうえで大切にしている考え方、コンテンツの作りかたについて紹介します。`}>
      <h2 id="site">サイトについて</h2>
      <p>
        {SITE_NAME}は、恋に悩んだり、少しだけ背中を押してほしかったりする日に、そっと寄りそう言葉を届ける無料の恋みくじです。
      </p>
      <p>
        片思い、返信待ち、復縁したい気持ちなど、いまの恋の状況にあわせたメッセージと、今日すぐにできる小さな行動を一緒にお届けします。結果がどうであっても、読んだあとに少し気持ちが軽くなることを大切にしています。
      </p>

      <h2 id="features">できること</h2>
      <ul>
        <li>一日ひとつの恋みくじ（毎朝4時に切り替わります）</li>
        <li>相性診断、脈あり診断、恋愛タイプ診断、片思い・復縁の恋みくじ</li>
        <li>大安カレンダー、恋愛用語辞典、印刷できる恋みくじ</li>
        <li>匿名で読める・書ける、みんなの恋の声</li>
        <li>
          <Link href="/tarot" prefetch={false}>恋愛タロット</Link>、
          <Link href="/tanjoubi" prefetch={false}>誕生日占い</Link>、
          <Link href="/jinja" prefetch={false}>縁結び神社のガイド</Link>、
          <Link href="/omikuji-junban" prefetch={false}>おみくじの順番と意味のガイド</Link>
        </li>
        <li>
          利用者が書いた恋みくじの言葉を投稿できる
          <Link href="/post?tab=fortune" prefetch={false}>みんなの恋ことば</Link>
          （運営者が確認してから公開します）
        </li>
      </ul>
      <p>
        どの機能も無料で、会員登録もありません。現在、広告も掲載していません。結果は未来を約束するものではなく、楽しむための目安です。
      </p>

      <h2 id="methodology">結果の決まり方（仕組み）</h2>
      <p>
        恋ことみくじの結果は、未来を予測するものではありません。運勢は決められた割合で抽選され、言葉は選んだ恋の状況に合うものの中から選ばれます。仕組みを公開しているのは、結果を楽しむための目安として受け取ってほしいからです。
      </p>
      <ul>
        <li>ふだんの日：大吉25％、中吉20％、小吉18％、吉17％、末吉13％、大凶7％</li>
        <li>大安の日：大吉80％で出やすくなります</li>
        <li>大大吉は大安や行事の日だけに、サイト全体で1日3つまで出ます</li>
        <li>言葉は427通り、17の恋の状況に合わせて選ばれます</li>
        <li>引けるのは1日1回で、毎朝4時（日本時間）に切り替わります</li>
        <li>相性％などの数字も目安です。数字だけで恋の決断をしないでください</li>
      </ul>
      <p>
        すべての言葉は{SITE_NAME}のために用意したオリジナルです。利用者が投稿した言葉は、運営者が確認して承認したものだけが公開されます。
      </p>

      <h2 id="values">大切にしていること</h2>
      <ul>
        <li>無料で、登録なしで、すぐに使えること</li>
        <li>本名や連絡先を入力しなくても楽しめること</li>
        <li>不安をあおる言葉ではなく、前向きになれる言葉を届けること</li>
        <li>メッセージは、恋ことみくじのために用意したオリジナルであること</li>
      </ul>

      <h2 id="operator">運営者</h2>
      <p>
        {SITE_NAME}は、{OPERATOR.name}が{OPERATOR.country}から運営しています。
        {/* TODO(owner): if a writer/checker name should be shown, add it here;
            the code records no personal name, so none is invented. */}
        {MESSAGE_ORIGIN}ご連絡は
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
              <br />
              <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
            </td>
          </tr>
        </tbody>
      </table>
    </LegalPage>
  );
}
