import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Kotori from "@/components/Kotori";
import { NEWS } from "@/lib/news";
import { OG_PAGES } from "@/lib/og-manifest";
import { absoluteUrl, withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/news", {
    title: `お知らせ｜新しい占い・機能の追加情報｜${SITE_NAME}`,
    description:
      "恋ことみくじのお知らせ一覧です。新しい占い・診断の追加や、機能の変更を新しい順にまとめています。すべて無料・登録なしで使えます。",
  }, OG_PAGES["news"]);
}

export default function NewsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "お知らせ",
        numberOfItems: NEWS.length,
        itemListElement: NEWS.map((n, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: n.title,
          ...(n.href ? { url: absoluteUrl(n.href.split("#")[0].split("?")[0] || "/") } : {}),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "お知らせ", item: absoluteUrl("/news") },
        ],
      },
    ],
  };
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "お知らせ" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-2 text-center">
        <Kotori mood="happy" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide">お知らせ</h1>
        <p className="max-w-[960px] text-sm leading-7 text-muted">
          恋ことみくじのお知らせは、新しい占い・診断の追加や機能の変更を、新しい順にまとめた一覧です。追加された機能もすべて無料で、登録なしに使えます。
        </p>
      </header>
      <ul className="mx-auto flex w-full max-w-[960px] flex-col gap-4">
        {NEWS.map((n) => (
          <li key={n.date + n.title} className="rounded-card-lg border border-line bg-surface p-5">
            <time dateTime={n.date} className="text-xs tabular-nums text-muted">
              {n.date.replaceAll("-", "/")}
            </time>
            <h2 className="mt-1 font-display text-lg font-extrabold">{n.title}</h2>
            <p className="mt-2 text-sm leading-7">{n.body}</p>
            {n.href ? (
              <p className="mt-3 text-sm">
                <Link href={n.href} prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
                  ページを見る
                </Link>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
