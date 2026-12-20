import type { Metadata } from "next";
import PrintContent from "@/components/PrintContent";
import { clampCount, parseSeed } from "@/lib/print";
import { withSeo } from "@/lib/seo";
import PrintStudio from "./PrintStudio";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Meta + body from the SEO process doc (2026-12-20), sections 6-9.
// The old meta led with 印刷できる恋みくじ; the new one leads with the main
// keyword おみくじ手作り (tab "20 Print", 1,300/mo) and names the template use.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await searchParams;
  const meta = await withSeo("/print", {
    title: "おみくじ手作り｜文化祭に印刷できる恋みくじ無料テンプレート｜恋ことみくじ",
    description:
      "おみくじ手作りは、文化祭やイベント用の恋みくじを10〜100枚、A4に9枚ずつ無料で印刷できるテンプレートです。切り取り線と折り線つき、登録不要でPDF保存もできます。",
  });
  return one(q.n) || one(q.s) ? { ...meta, robots: { index: false, follow: true } } : meta;
}

// The page ships only the shell: slips are fetched from /api/print when a
// sheet is made (PrintStudio), so this HTML stays light. A link with ?n= or
// ?s= still opens with its sheets ready, exactly as before. The SEO body
// (PrintContent) sits under the tool, full-width like home, and is
// print:hidden so printed output stays A4 sheets only.
export default async function PrintPage({ searchParams }: Props) {
  const q = await searchParams;
  const n = clampCount(one(q.n));
  const seed = parseSeed(one(q.s));
  const autoLoad = one(q.n) !== undefined || one(q.s) !== undefined;

  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8 print:block print:max-w-none print:p-0">
      <header className="flex flex-col items-center gap-3 text-center print:hidden">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">おみくじ手作り</span>
          文化祭に印刷できる恋みくじ
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          おみくじ手作りは、枚数を選んでA4に印刷し、切って二つ折りにするだけで作れる無料の恋みくじです。文例も枠も用意されていて、登録はいりません。
        </p>
        <p className="text-sm text-muted">
          A4用紙1枚に9枚、10〜100枚まで作れます。先に
          <a href="#maisuu" className="font-bold text-primary-text underline underline-offset-4">
            枚数とA4用紙の目安
          </a>
          を見てから作ることもできます。
        </p>
      </header>

      <noscript>
        <p className="mx-auto w-full max-w-[210mm] rounded-card border border-line bg-surface p-5 text-center text-sm text-muted print:hidden">
          印刷用シートをつくるには、ブラウザのJavaScriptをオンにしてください。
          <br />
          オンにしたら、枚数を選んで「この枚数でつくる」を押すだけです。
        </p>
      </noscript>

      <PrintStudio initialCount={n} initialSeed={seed} autoLoad={autoLoad} />

      <PrintContent />
    </div>
  );
}
