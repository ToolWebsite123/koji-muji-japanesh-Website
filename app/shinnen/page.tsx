import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import ShinnenContent from "@/components/ShinnenContent";
import { CurrentShinnenYear } from "@/components/TodayDate";
import { FORTUNES } from "@/lib/fortunes";
import { OG_PAGES } from "@/lib/og-manifest";
import { withSeo } from "@/lib/seo";
import { shinnenPool, shinnenYear } from "@/lib/shinnen";
import ShinnenApp from "./ShinnenApp";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Meta + body from the SEO process doc (2026-12-20), sections 6-9.
// The year comes from shinnenYear() (December already draws next year's
// fortune). The page is prerendered, so title/description/body carry the
// build year; the header year and the draw pool are corrected in the
// browser (CurrentShinnenYear / ShinnenApp), and a redeploy refreshes the
// static text.
export function generateMetadata(): Metadata {
  const year = shinnenYear();
  return withSeo("/shinnen", {
    title: `新年のおみくじ｜${year}年の恋愛運を占う新年恋みくじ｜恋ことみくじ`,
    description: `新年のおみくじは、${year}年の恋愛運を一年に一度だけ占う無料の新年恋みくじです。吉凶と12か月の恋ごよみ、恋の追い風月がわかります。登録不要で、結果はこの端末に保存されます。`,
  }, OG_PAGES["shinnen"]);
}

export default function ShinnenPage() {
  const year = shinnenYear();
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "新年のおみくじ" }]} />
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-wide md:text-4xl">
          <span className="mb-1 block text-base tracking-[0.35em] text-primary-text md:text-lg">新年のおみくじ</span>
          <CurrentShinnenYear initialYear={year} />年の恋愛運を占う新年恋みくじ
        </h1>
        <p className="max-w-[960px] leading-8 text-ink/90">
          新年のおみくじは、<CurrentShinnenYear initialYear={year} />年のあなたの恋を一年に一度だけ占う、無料の新年恋みくじです。名前も生年月日も聞かず、ボタンを押すだけで引けます。
        </p>
        <p className="text-sm text-muted">
          結果では、吉凶と恋の言葉、次の一歩、12か月の恋ごよみと恋の追い風月が表示されます。先に
          <a href="#kekka" className="font-bold text-primary-text underline underline-offset-4">
            吉凶7種類の出やすさ
          </a>
          を見てから引くこともできます。
        </p>
      </header>
      <div className="mx-auto w-full max-w-[640px]">
        <ShinnenApp pools={[shinnenPool(year, FORTUNES), shinnenPool(year + 1, FORTUNES)]} />
      </div>
      <ShinnenContent year={year} />
    </div>
  );
}
