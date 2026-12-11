import type { Metadata } from "next";
import { FORTUNES } from "@/lib/fortunes";
import { withSeo } from "@/lib/seo";
import { shinnenPool, shinnenYear } from "@/lib/shinnen";
import { SITE_NAME } from "@/lib/site";
import ShinnenApp from "./ShinnenApp";

export async function generateMetadata(): Promise<Metadata> {
  const year = shinnenYear();
  return withSeo("/shinnen", {
    title: `${year}年 新年恋みくじ｜${SITE_NAME}`,
    description: `${year}年のあなたの恋をうらなう、一年に一度の新年恋みくじ。12か月の恋ごよみと、恋の追い風月つき。無料・登録なし。`,
  });
}

export default function ShinnenPage() {
  const year = shinnenYear();
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <p className="font-display text-sm tracking-[0.3em] text-primary-text">{year}</p>
        <h1 className="text-2xl font-extrabold">新年恋みくじ</h1>
        <p className="text-sm text-muted">一年の恋を見わたす、年に一度の特別な恋みくじ。12か月の恋ごよみつきです。</p>
      </header>
      <ShinnenApp pool={shinnenPool(year, FORTUNES)} />
      <p className="text-center text-xs text-muted">恋みくじはエンターテインメントです。結果は未来を約束するものではありません。</p>
    </div>
  );
}
