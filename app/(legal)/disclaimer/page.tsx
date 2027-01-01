import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

export const metadata: Metadata = withSeo("/disclaimer", {
  title: `免責事項｜${SITE_NAME}`,
  description: `${SITE_NAME}の恋みくじは楽しむためのものです。結果の受け止めかたや、サービスの利用についての注意点です。`,
  alternates: { canonical: "/disclaimer" },
});

export default function DisclaimerPage() {
  return (
    <LegalPage title="免責事項" path="/disclaimer" description={`${SITE_NAME}の恋みくじは楽しむためのものです。結果の受け止めかたや、サービスの利用についての注意点です。`}>
      <h2 id="sec-1">恋みくじは楽しむためのものです</h2>
      <p>
        {SITE_NAME}の結果やメッセージは、毎日を少し前向きに過ごすためのエンターテインメントです。恋愛の結果や未来の出来事を予言・保証するものではありません。
      </p>
      <p>
        「大凶」が出ても、悪いことが起きるという意味ではありません。気をつけたいことや、行動のヒントとして受け止めてください。
      </p>

      <h2 id="sec-2">診断の結果も、目安です</h2>
      <p>
        相性診断、脈あり診断、恋愛タイプ診断、運命の人占いなどの結果は、入力をもとにした楽しむための目安です。相手の本当の気持ちや、ふたりの将来を言い当てるものではありません。結果が思っていたものと違っても、自分や相手を責める材料にしないでください。
      </p>
      <p>
        みんなの恋の声・みんなの声ボードの投稿は、利用者の方の言葉です。運営者が内容を確認してから公開しますが、投稿の内容が事実であることを保証するものではありません。
      </p>

      <h2 id="sec-3">大切な判断は、あなた自身で</h2>
      <p>
        結果をもとにした判断や行動は、ご自身の責任でお願いします。告白・別れ・復縁などの大切なことは、相手の気持ちと自分の気持ちを大事にして決めてください。
      </p>

      <h2 id="sec-4">専門的な相談の代わりにはなりません</h2>
      <p>
        心や体の不調、人間関係のトラブル、法律に関わる問題などは、医師・カウンセラー・専門の窓口にご相談ください。つらい気持ちが続くときは、ひとりで抱えこまず、身近な人や
        <a href="https://www.mhlw.go.jp/mamorouyokokoro/" target="_blank" rel="noopener noreferrer">
          厚生労働省「まもろうよ こころ」
        </a>
        の相談窓口を頼ってください。
      </p>
      {/* Numbers verified 2026-12-21 from official pages: 文部科学省
          「24時間子供SOSダイヤル」について
          (https://www.mext.go.jp/a_menu/shotou/seitoshidou/1306988.htm)
          and 長野県「チャイルドライン(18歳までの子ども専用電話)」
          (https://www.pref.nagano.lg.jp/jisedai/kyoiku/kodomo/sodan/childline.html),
          link target https://childline.or.jp/ */}
      <ul>
        <li>
          <a href="https://www.mext.go.jp/a_menu/shotou/seitoshidou/1306988.htm" target="_blank" rel="noopener noreferrer">
            文部科学省「24時間子供SOSダイヤル」
          </a>
          ：<a href="tel:0120078310">0120-0-78310</a>（24時間・無料）
        </li>
        <li>
          <a href="https://childline.or.jp/" target="_blank" rel="noopener noreferrer">
            チャイルドライン
          </a>
          （18歳まで）：<a href="tel:0120997777">0120-99-7777</a>（毎日16時〜21時、12月29日〜1月3日は休止・無料）
        </li>
      </ul>

      <h2 id="sec-5">暦の情報について</h2>
      <p>
        六曜（大安など）は、天文計算にもとづいて本サービスが独自に計算しています。正確さには注意していますが、ほかの暦と異なる場合があります。
      </p>

      <h2 id="sec-6">サービスの提供について</h2>
      <ul>
        <li>メンテナンスや不具合などにより、予告なくサービスを停止・変更することがあります。</li>
        <li>端末に保存された履歴は、ブラウザの設定や操作によって消えることがあります。大切な履歴はバックアップコードで保存してください。</li>
        <li>本サービスから移動した外部サイトの内容について、運営者は責任を負いません。</li>
      </ul>

      <p>
        ご利用のルールは<Link href="/terms" prefetch={false}>利用規約</Link>もあわせてご確認ください。
      </p>
    </LegalPage>
  );
}
