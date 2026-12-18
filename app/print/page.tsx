import type { Metadata } from "next";
import { clampCount, parseSeed } from "@/lib/print";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import PrintStudio from "./PrintStudio";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await searchParams;
  const meta = await withSeo("/print", {
    title: `印刷できる恋みくじ｜文化祭・イベントに無料で｜${SITE_NAME}`,
    description: "文化祭やイベントで使える、印刷できる恋みくじ。10〜100枚をA4に並べて、切り取り線と折り線つきで印刷できます。無料・登録なし。",
  });
  return one(q.n) || one(q.s) ? { ...meta, robots: { index: false, follow: true } } : meta;
}

// The page ships only the shell: slips are fetched from /api/print when a
// sheet is made (PrintStudio), so this HTML stays light. A link with ?n= or
// ?s= still opens with its sheets ready, exactly as before.
export default async function PrintPage({ searchParams }: Props) {
  const q = await searchParams;
  const n = clampCount(one(q.n));
  const seed = parseSeed(one(q.s));
  const autoLoad = one(q.n) !== undefined || one(q.s) !== undefined;

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-6 print:block print:max-w-none print:p-0">
      <header className="flex w-full max-w-[210mm] flex-col gap-2 self-center text-center print:hidden">
        <h1 className="text-2xl font-extrabold">印刷できる恋みくじ</h1>
        <p className="text-sm text-muted">
          文化祭やイベントで使える恋みくじです。無料・登録なしで、何回でも印刷できます。
          <br />
          A4用紙1枚に9枚。切り取り線で切って、折り線で内側に二つ折りにすると、中が見えなくなります。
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

      <p className="text-center text-xs text-muted print:hidden">
        恋みくじはエンターテインメントです。印刷したものは、学校やイベントで自由に使ってください（販売はご遠慮ください）。
      </p>
    </div>
  );
}
