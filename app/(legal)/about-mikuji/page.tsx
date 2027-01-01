import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { CONTENT_UPDATED, formatContentDate } from "@/lib/content-dates";
import { EVENT_LABELS } from "@/lib/calendar";
import {
  DAIDAIKICHI_CHANCE,
  DAIDAIKICHI_DAILY_LIMIT,
  KIKKYO_ODDS,
  REPEAT_DAYS,
} from "@/lib/draw";
import { MESSAGE_ORIGIN } from "@/lib/message-origin";
import { KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { REPORTS_TO_HIDE } from "@/lib/ugc";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// withSeo adds canonical + og:url/og:title/og:description + twitter tags
export const metadata: Metadata = withSeo("/about-mikuji", {
  title: `恋ことみくじのしくみ｜${SITE_NAME}`,
  description: `${SITE_NAME}の結果の決まりかた、大安の日のルール、すべて無料であること、メッセージとデータの扱いをわかりやすく説明します。`,
}, OG_PAGES["about-mikuji"]);

const pct = (n: number) => `${Math.round(n * 100)}%`;

// Trust page. Numbers come from lib/draw.ts so this page never drifts from the real rules.
export default function AboutMikujiPage() {
  const events = Object.values(EVENT_LABELS).join("・");
  return (
    <LegalPage
      title="恋ことみくじのしくみ"
      lead="安心して楽しんでもらえるように、結果の決まりかたやデータの扱いを、かくさずにお伝えします。"
      updated={formatContentDate(CONTENT_UPDATED["about-mikuji"])}
    >
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": "https://koimikujido-omikujido.com/about-mikuji#page",
            name: "恋ことみくじのしくみ",
            url: "https://koimikujido-omikujido.com/about-mikuji",
            inLanguage: "ja",
            dateModified: CONTENT_UPDATED["about-mikuji"],
            isPartOf: { "@id": "https://koimikujido-omikujido.com/#website" },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <h2 id="draw">結果はどうやって決まるの？</h2>
      <p>恋みくじは、次の順番で一枚を選んでいます。</p>
      <ol>
        <li>
          まず、運勢を大吉・中吉・小吉・吉・末吉・大凶の中から、コンピューターの乱数で決めます。それぞれの割合は
          <a href="#odds">下の表</a>のとおりです。
        </li>
        <li>つぎに、入力してくれた恋の状況や相手との関係にあうメッセージの中から、ひとつを選びます。</li>
        <li>最近{REPEAT_DAYS}日のあいだに出たメッセージは、なるべく出ないようにしています。</li>
      </ol>
      <p>
        恋みくじは1日1回。日付は毎朝4:00（日本時間）に切りかわります。同じ日にもう一度ひらいても、その日の結果が表示されます。
      </p>
      <p>
        {MESSAGE_ORIGIN}
      </p>

      <h2 id="odds">運勢の割合</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">運勢</th>
            <th scope="col">ふだんの日</th>
            <th scope="col">大安の日</th>
          </tr>
        </thead>
        <tbody>
          {KIKKYO_ORDER.filter((k) => k !== "daidaikichi").map((k) => (
            <tr key={k}>
              <th scope="row">{KIKKYO_LABEL[k]}</th>
              <td>{KIKKYO_ODDS.normal[k]}%</td>
              <td>{KIKKYO_ODDS.taian[k]}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>「大大吉」は特別な運勢なので、この表とは別に決まります（大大吉が出たときは、表の結果と入れかわります）。</p>

      <h2 id="taian">大安の日のルール</h2>
      <p>
        六曜の「大安」の日は、大吉が出る割合が{KIKKYO_ODDS.taian.daikichi}%に上がります。次の大安は
        <Link href="/calendar" prefetch={false}>
          大安カレンダー
        </Link>
        で確かめられます。
      </p>
      <p>
        さらに、大安と特別な日（{events}）には、めったに出ない「大大吉」に出会えることがあります。確率は1回あたり
        {pct(DAIDAIKICHI_CHANCE)}で、サイト全体で1日{DAIDAIKICHI_DAILY_LIMIT}回までです。
      </p>

      <h2 id="daikyo">大凶が出たら</h2>
      <p>
        大凶は「悪いことが起きる」という意味ではありません。恋ことみくじでは、ここから上がっていくためのヒントとして、やさしい解説と「次の一歩」、おまもりの言葉をお届けしています。
      </p>

      <h2 id="free">ぜんぶ無料です</h2>
      <ul>
        <li>恋みくじ、相性みくじ、脈ありサインチェック、図鑑、カレンダーなど、すべての機能が無料です。</li>
        <li>会員登録やログインはありません。有料プランや、お金を払うと見られる結果もありません。</li>
        <li>「鍵つき」の内容はありません。図鑑でまだ出ていないみくじは「まだ出会っていない」と表示されるだけです。</li>
      </ul>

      <h2 id="safe">あやしい勧誘はしません</h2>
      <ul>
        <li>開運グッズの販売、有料の鑑定、別のサイトへの誘導はしません。</li>
        <li>運営者から個別にメッセージを送ったり、連絡先を聞いたりすることはありません。</li>
        <li>結果を理由に、不安をあおることはしません。恋みくじは楽しむためのものです。</li>
      </ul>
      <p>
        もし「恋ことみくじ」を名のる人からお金や連絡先を求められたら、それは運営者ではありません。
        <Link href="/contact" prefetch={false}>
          お問い合わせフォーム
        </Link>
        から教えてください。
      </p>

      <h2 id="data">データの扱い</h2>
      <ul>
        <li>履歴・図鑑・恋日記・相性みくじの名前と生年月日は、あなたの端末（ブラウザ）の中だけに保存します。</li>
        <li>
          「1日1回」を守るため、ランダムな英数字の匿名IDを Cookie に保存します。お名前やメールアドレスとは結びつきません。
        </li>
        <li>脈ありサインチェックと相性みくじの答えは、どこにも送られません。</li>
        <li>
          みんなの声・恋の声への投稿は、運営者が確認してから公開します。{REPORTS_TO_HIDE}
          件の報告がついた投稿は自動で非表示になります。荒らし対策に Cloudflare Turnstile を使います。
        </li>
        <li>アクセス解析は、同意してくれた場合だけ使います。</li>
      </ul>
      <p>
        くわしくは
        <Link href="/privacy" prefetch={false}>
          プライバシーポリシー
        </Link>
        と
        <Link href="/external" prefetch={false}>
          外部送信ポリシー
        </Link>
        をご覧ください。
      </p>

      <p className="text-sm text-muted">恋みくじはエンターテインメントです。結果は未来を約束するものではありません。</p>
    </LegalPage>
  );
}
