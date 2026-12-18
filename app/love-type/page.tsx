import type { Metadata } from "next";
import LoveTypeBird from "@/components/LoveTypeBird";
import { LOVE_QUESTIONS, LOVE_TYPE_LIST } from "@/lib/love-type";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import LoveTypeApp from "./LoveTypeApp";

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/love-type", {
    title: `恋愛タイプ診断｜8タイプのことりで見る、あなたの恋のかたち｜${SITE_NAME}`,
    description: `${LOVE_QUESTIONS.length}の質問に答えるだけで、8つの恋愛タイプからあなたのタイプがわかります。結果はこの端末の中だけで計算。無料・登録なし。`,
  });
}

export default function LoveTypePage() {
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋愛タイプ診断</h1>
        <p className="text-sm text-muted">
          {LOVE_QUESTIONS.length}の質問で、8つのタイプからあなたの恋のかたちを見つけます。
          <br />
          近いと思うほうを、直感で選んでね。
        </p>
      </header>
      <LoveTypeApp />
      <section aria-labelledby="all-types" className="flex flex-col gap-3">
        <h2 id="all-types" className="text-center text-lg font-extrabold">8つの恋愛タイプ</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {LOVE_TYPE_LIST.map((t) => (
            <li key={t.id} className="flex flex-col items-center gap-1 rounded-card border border-line bg-surface p-3 text-center">
              <LoveTypeBird type={t} className="h-16 w-16" />
              <p className="text-sm font-bold">{t.name}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-center text-xs text-muted">診断はエンターテインメントです。あなたの恋のかたちは、ひとつに決まるものではありません。</p>
    </div>
  );
}
