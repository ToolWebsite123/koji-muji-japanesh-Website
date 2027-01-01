import type { Metadata } from "next";
import Link from "next/link";
import Kotori from "@/components/Kotori";
import { OG_PAGES } from "@/lib/og-manifest";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { webPageJsonLd, withSeo } from "@/lib/seo";
import { WORRY_INDEXABLE } from "@/lib/seo-pages";
import { WORRY_THEMES } from "@/lib/worry";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// Worry-theme guidance index: support/guide pages with their own metadata
// and sitemap entries. Guide angle only — the main tool keywords
// 片思い占い / 復縁占い stay on /kataomoi and /fukuen.
export function generateMetadata(): Metadata {
  return withSeo("/worry", {
    title: "恋の悩みガイド｜いまの気持ちに寄りそう言葉｜恋ことみくじ",
    description:
      "片思い、返信待ち、告白の迷い、交際中、失恋、出会い……いまの恋の状況に合わせた読みものと、やさしい小さな一歩をまとめました。占いの前に気持ちを整えたい日のガイドです。",
    ...(WORRY_INDEXABLE ? {} : { robots: { index: false, follow: true } }),
  }, OG_PAGES["worry"]);
}
export default function WorryIndexPage() {
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6 px-4 py-6">
      <JsonLd
        data={webPageJsonLd({
          path: "/worry",
          name: "恋の悩みガイド｜いまの気持ちに寄りそう言葉｜恋ことみくじ",
          description:
            "片思い、返信待ち、告白の迷い、交際中、失恋、出会い……いまの恋の状況に合わせた読みものと、やさしい小さな一歩をまとめました。占いの前に気持ちを整えたい日のガイドです。",
          breadcrumb: [
            { name: "恋ことみくじ", path: "/" },
            { name: "恋の悩みガイド", path: "/worry" },
          ],
        })}
      />
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "恋の悩みガイド" }]} className="-mb-2" />
      <header className="flex flex-col items-center gap-2 text-center">
        <Kotori mood="smile" carry="letter" className="h-16 w-20" />
        <h1 className="text-2xl font-extrabold">いまの気持ちに寄りそう言葉</h1>
        <p className="text-sm text-muted">
          片思い、返信待ち、交際中……いまの恋の状況に合わせた、
          <br />
          やさしい読みものと小さな一歩をまとめました。
        </p>
      </header>
      <div className="flex flex-col gap-3 leading-8 text-ink/90">
        <p>気持ちが揺れる日は、占いの結果だけで決めようとすると、かえって不安が大きくなることがあります。恋の悩みガイドは、片思いや返信待ち、告白の迷いなど、いまの状況ごとに気持ちを整理するための読みものです。</p>
        <p>それぞれのページには、よくある気持ちの動きと、今日できる小さな一歩をまとめました。読み終えたら、恋みくじを一日にひとつ引いて、言葉をそっと受け取ってみてください。</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {WORRY_THEMES.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/worry/${t.slug}`}
              prefetch={false}
              className="group flex h-full flex-col gap-2 rounded-card-lg border border-line bg-surface p-5 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-display text-lg font-extrabold group-hover:text-primary-text">{t.title}</span>
                <span aria-hidden="true" className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </span>
              <span className="text-sm text-muted">{t.lead}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-xs text-muted">
        読みものは楽しむためのものです。恋の決断は、あなたの気持ちを大切に。
      </p>
    </div>
  );
}
