import type { Metadata } from "next";
import Link from "next/link";
import Kotori from "@/components/Kotori";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/tools", {
    title: `占い・診断いちらん｜恋みくじ・恋愛タイプ・ソウルメイト｜${SITE_NAME}`,
    description: `恋ことみくじの${TOOLS.length}の占い・診断とツールをまとめました。恋みくじ、相性みくじ、恋愛タイプ診断、ソウルメイト診断、印刷できる恋みくじなど。すべて無料・登録なし。`,
  });
}

export default function ToolsPage() {
  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <Kotori mood="happy" carry="letter" className="h-16 w-20" />
        <h1 className="text-2xl font-extrabold">占い・診断いちらん</h1>
        <p className="text-sm text-muted">
          恋ことみくじで遊べる、すべての占い・診断です。
          <br />
          どれも無料・登録なしで、ぜんぶの機能が使えます。
        </p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              prefetch={false}
              className="group flex h-full flex-col gap-2 rounded-card-lg border border-line bg-surface p-5 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-line px-3 py-0.5 text-xs font-bold text-muted-2">{t.tag}</span>
                <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-0.5">→</span>
              </span>
              <span className="font-display text-lg font-extrabold group-hover:text-primary-text">{t.title}</span>
              <span className="text-sm text-muted">{t.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-sm">
        <Link href="/worry" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
          いまの気持ちに寄りそう言葉（片思い・返信待ち・交際中…）
        </Link>
      </p>
      <p className="text-center text-xs text-muted">占い・診断はエンターテインメントです。結果は未来を約束するものではありません。</p>
    </div>
  );
}
