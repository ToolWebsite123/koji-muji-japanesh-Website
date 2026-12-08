import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `免責事項｜${SITE_NAME}`,
  description: `${SITE_NAME}の恋みくじは楽しむためのものです。結果の受け止めかたや、サービスの利用についての注意点です。`,
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <LegalPage title="免責事項">
      <h2>恋みくじは楽しむためのものです</h2>
      <p>
        {SITE_NAME}の結果やメッセージは、毎日を少し前向きに過ごすためのエンターテインメントです。恋愛の結果や未来の出来事を予言・保証するものではありません。
      </p>
      <p>
        「大凶」が出ても、悪いことが起きるという意味ではありません。気をつけたいことや、行動のヒントとして受け止めてください。
      </p>

      <h2>大切な判断は、あなた自身で</h2>
      <p>
        結果をもとにした判断や行動は、ご自身の責任でお願いします。告白・別れ・復縁などの大切なことは、相手の気持ちと自分の気持ちを大事にして決めてください。
      </p>

      <h2>専門的な相談の代わりにはなりません</h2>
      <p>
        心や体の不調、人間関係のトラブル、法律に関わる問題などは、医師・カウンセラー・専門の窓口にご相談ください。つらい気持ちが続くときは、ひとりで抱えこまず、身近な人や
        <a href="https://www.mhlw.go.jp/mamorouyokokoro/" target="_blank" rel="noopener noreferrer">
          厚生労働省「まもろうよ こころ」
        </a>
        の相談窓口を頼ってください。
      </p>

      <h2>暦の情報について</h2>
      <p>
        六曜（大安など）は、天文計算にもとづいて本サービスが独自に計算しています。正確さには注意していますが、ほかの暦と異なる場合があります。
      </p>

      <h2>サービスの提供について</h2>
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
