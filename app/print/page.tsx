import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Suspense } from "react";
import PrintContent from "@/components/PrintContent";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import PrintStudio from "./PrintStudio";

// Prerendered once and edge-cached for every query variant: ?n= / ?s= are
// read in the browser (PrintStudio), and a link carrying them adds noindex
// there. The static HTML below is the plain, indexable /print.
export const dynamic = "force-static";

// Meta + body from the SEO process doc (2026-12-20), sections 6-9.
// The old meta led with 印刷できる恋みくじ; the new one leads with the main
// keyword おみくじ手作り (tab "20 Print", 1,300/mo) and names the template use.
export function generateMetadata(): Metadata {
  return withSeo("/print", {
    title: "おみくじ手作り｜文化祭に印刷できる恋みくじ無料テンプレート｜恋ことみくじ",
    description:
      "おみくじ手作りは、文化祭やイベント用の恋みくじを10〜100枚、A4に9枚ずつ無料で印刷できるテンプレートです。切り取り線と折り線つき、登録不要でPDF保存もできます。",
  }, OG_PAGES["print"]);
}

// The page ships only the shell: slips are fetched from /api/print when a
// sheet is made (PrintStudio), so this HTML stays light. A link with ?n= or
// ?s= still opens with its sheets ready, exactly as before. The SEO body
// (PrintContent) sits under the tool, full-width like home, and is
// print:hidden so printed output stays A4 sheets only.
export default function PrintPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8 print:block print:max-w-none print:p-0">
      <div className="print:hidden">
        <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "おみくじ手作り" }]} />
      </div>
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

      <Suspense
        fallback={
          <p className="mx-auto w-full max-w-[210mm] rounded-card border border-line bg-surface p-5 text-center text-sm text-muted print:hidden">
            印刷プレビューを読みこんでいます…
          </p>
        }
      >
        <PrintStudio />
      </Suspense>

      <PrintContent />
    </div>
  );
}
