import type { Metadata } from "next";
import Link from "next/link";
import Kotori from "@/components/Kotori";
import { FORTUNES } from "@/lib/fortunes";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { clampCount, parseSeed, pickPrintSlips, PRINT_MAX, PRINT_MIN, type PrintSlip, toPages } from "@/lib/print";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import PrintButton from "./PrintButton";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await searchParams;
  const meta = withSeo("/print", {
    title: `印刷できる恋みくじ｜文化祭・イベントに無料で｜${SITE_NAME}`,
    description: "文化祭やイベントで使える、印刷できる恋みくじ。10〜100枚をA4に並べて、切り取り線と折り線つきで印刷できます。無料・登録なし。",
  });
  return one(q.n) || one(q.s) ? { ...meta, robots: { index: false, follow: true } } : meta;
}

const newSeed = () => (crypto.getRandomValues(new Uint32Array(1))[0] & 0x7ffffffe) + 1;

function Slip({ s }: { s: PrintSlip }) {
  return (
    <div className="print-slip">
      <div className="print-slip-top">
        <Kotori mood="happy" carry="letter" className="print-slip-bird" />
        <p className="print-slip-title">恋みくじ</p>
        <p className="print-slip-brand">恋ことみくじ</p>
      </div>
      <p className="print-fold" aria-hidden="true">
        <span>折り線</span>
      </p>
      <div className="print-slip-body">
        <p className="print-slip-level">{KIKKYO_LABEL[s.kikkyo]}</p>
        <p className="print-slip-text">
          {s.text.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </p>
        <p className="print-slip-next">次の一歩：{s.next}</p>
      </div>
    </div>
  );
}

export default async function PrintPage({ searchParams }: Props) {
  const q = await searchParams;
  const n = clampCount(one(q.n));
  const seed = parseSeed(one(q.s)) ?? newSeed();
  const slips = pickPrintSlips(n, seed, FORTUNES);
  const pages = toPages(slips);

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-6 print:block print:max-w-none print:p-0">
      <header className="flex flex-col gap-2 text-center print:hidden">
        <h1 className="text-2xl font-extrabold">印刷できる恋みくじ</h1>
        <p className="text-sm text-muted">
          文化祭やイベントで使える恋みくじです。無料・登録なしで、何回でも印刷できます。
          <br />
          A4用紙1枚に9枚。切り取り線で切って、折り線で内側に二つ折りにすると、中が見えなくなります。
        </p>
      </header>

      <form method="get" action="/print" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 print:hidden">
        <label htmlFor="print-n" className="font-bold">
          枚数（{PRINT_MIN}〜{PRINT_MAX}枚）
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id="print-n"
            name="n"
            type="number"
            inputMode="numeric"
            min={PRINT_MIN}
            max={PRINT_MAX}
            defaultValue={n}
            className="tap w-28 rounded-card-sm border border-line bg-bg px-3 text-lg"
          />
          <button type="submit" className="tap rounded-full border border-line bg-soft px-5 text-sm font-bold text-primary-text hover:bg-surface">
            この枚数でつくる
          </button>
        </div>
        <p className="text-xs text-muted">言葉は恋ことみくじの恋みくじからランダムに選ばれます。「別の言葉にする」で入れかえられます。</p>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
        <PrintButton />
        <Link
          href={`/print?n=${n}&s=${newSeed()}`}
          className="tap flex items-center rounded-full border border-line bg-surface px-5 text-sm font-bold text-primary-text hover:bg-soft"
        >
          別の言葉にする
        </Link>
      </div>
      <p className="text-center text-sm text-muted print:hidden" aria-live="polite">
        {n}枚・A4 {pages.length}ページ
      </p>

      <div className="flex flex-col items-center gap-6 print:block" aria-label="印刷プレビュー">
        {pages.map((page, i) => (
          <section key={i} className="print-sheet" aria-label={`${i + 1}ページ目`}>
            {page.map((s, j) => (
              <Slip key={`${s.id}-${j}`} s={s} />
            ))}
          </section>
        ))}
      </div>

      <p className="text-center text-xs text-muted print:hidden">
        恋みくじはエンターテインメントです。印刷したものは、学校やイベントで自由に使ってください（販売はご遠慮ください）。
      </p>
    </div>
  );
}
