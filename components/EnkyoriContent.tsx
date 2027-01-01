import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { organizationNode, organizationRef } from "@/lib/seo";
import FaqList from "./FaqList";
import { Section } from "./HomeContent";
import UpdatedDate from "./UpdatedDate";

// /enkyori body (Phase A): original writing. The draw itself is the same
// daily 恋みくじ with 遠距離恋愛中 preselected; no new odds or claims.

const FAQ = [
  {
    q: "遠距離恋愛占いは無料ですか？",
    a: "はい、無料です。会員登録やログインもなく、一日ひとつ引けます。日本時間の朝4時に切りかわります。",
  },
  {
    q: "結果は相手の気持ちを教えてくれますか？",
    a: "いいえ。結果はあなたの気持ちを整えるための言葉です。相手の気持ちを断定するものではないので、連絡や約束はふたりで話して決めてください。",
  },
  {
    q: "今日もう恋みくじを引いた場合はどうなりますか？",
    a: "恋みくじは一日ひとつなので、今日の結果がもう一度表示されます。明日、朝4時を過ぎてから新しい言葉を引けます。",
  },
  {
    q: "会えない日がつらいときはどうすればいいですか？",
    a: "寂しさを短い言葉で相手に伝えること、自分の楽しみの時間を大切にすること、次に会う日や小さな約束を作ることが助けになります。つらさが続くときは信頼できる人に話してください。",
  },
];

export default function EnkyoriContent() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "遠距離恋愛占い",
        url: "https://koimikujido-omikujido.com/enkyori",
        inLanguage: "ja",
        dateModified: CONTENT_UPDATED.enkyori,
        author: organizationRef(),
        publisher: organizationRef(),
      },
      organizationNode(),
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
    <div className="flex flex-col gap-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Section id="kekka" title="結果でわかること">
        <p>
          遠距離恋愛占いでは、「遠距離恋愛中」を選んだ状態で一日ひとつの恋みくじを引けます。運勢（大大吉から大凶までの7種類）と、会えない日々に寄りそう言葉、解説、今日の次の一歩が届きます。言葉は全部で427通りあり、遠距離恋愛中の状況に合わせた言葉と、みんな向けの言葉から選ばれます。
        </p>
        <p>
          大安の日は大吉が出やすくなり、大大吉は大安と行事の日だけ、サイト全体で1日3通まで出ます。トップページの
          <Link href="/#minna-no-kekka" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            みんなの今日の結果
          </Link>
          で、今日の集計と大大吉の残り数も見られます。
        </p>
      </Section>
      <Section id="tsuzukeru" title="遠距離恋愛を続ける小さなコツ">
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">場面</th>
              <th scope="col">小さなコツ</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["連絡のペース", "毎日短く、週に一度ゆっくり電話など、ふたりで無理のない形を決める"],
              ["返信が遅い日", "一日の速さで気持ちを決めつけず、数日の流れで見る"],
              ["寂しい夜", "責める言い方ではなく「今日はちょっと寂しい」と短く伝える"],
              ["会えない期間", "次に会う日や、同じ映画を見るなどの小さな約束を作る"],
              ["自分の毎日", "友だち・趣味・勉強の時間を大切にし、明るい話を増やす"],
            ].map(([scene, tip]) => (
              <tr key={scene}>
                <th scope="row">{scene}</th>
                <td data-label="小さなコツ">{tip}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          もっと読みたいときは、
          <Link href="/worry/enkyori" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            遠距離恋愛中のあなたへ（恋の悩みガイド）
          </Link>
          に、会えない日の過ごし方をまとめました。ふたりの相性を見たいときは
          <Link href="/aisho" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
            ふたり相性みくじ
          </Link>
          もどうぞ。
        </p>
      </Section>
      <Section id="faq" title="よくある質問">
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="enkyori" />
    </div>
  );
}
