import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Kotori from "@/components/Kotori";
import GuideVideo from "@/components/GuideVideo";
import { COLUMNS, COLUMN_HUB } from "@/lib/columns";
import { OG_PAGES } from "@/lib/og-manifest";
import { absoluteUrl, withSeo } from "@/lib/seo";

// 恋のコラム hub (Phase C): seasonal confession guides + how to read a
// result. Each column owns one keyword (lib/columns.ts); the seasonal
// guides do not target バレンタイン占い / 七夕占い (/season owns those).
// Prerendered once at build time; nothing personal on this page.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/column", {
    title: COLUMN_HUB.metaTitle,
    description: COLUMN_HUB.metaDescription,
  }, OG_PAGES["column"]);
}

const CATEGORIES = ["季節のコラム", "結果の読み方"] as const;

export default function ColumnHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: COLUMN_HUB.title,
        numberOfItems: COLUMNS.length,
        itemListElement: COLUMNS.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.title,
          url: absoluteUrl(`/column/${c.slug}`),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: COLUMN_HUB.title, item: absoluteUrl("/column") },
        ],
      },
    ],
  };
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: COLUMN_HUB.title }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-2 text-center">
        <Kotori mood="happy" carry="letter" className="h-16 w-20" />
        <h1 className="font-display text-3xl font-extrabold tracking-wide">{COLUMN_HUB.title}</h1>
        <p className="max-w-[960px] text-sm leading-7 text-muted">{COLUMN_HUB.lead}</p>
      </header>
      <GuideVideo slug="column" />
      {CATEGORIES.map((category) => (
        <section key={category} aria-labelledby={`column-${category}`} className="mx-auto w-full max-w-[960px]">
          <h2 id={`column-${category}`} className="font-display text-lg font-extrabold">
            {category}
          </h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {COLUMNS.filter((c) => c.category === category).map((c) => (
              <li key={c.slug} className="rounded-card-lg border border-line bg-surface p-5">
                <p className="text-xs font-bold text-primary-text">{c.seasonLabel}</p>
                <h3 className="mt-1 font-display text-lg font-extrabold">
                  <Link
                    href={`/column/${c.slug}`}
                    prefetch={false}
                    className="underline-offset-4 hover:underline"
                  >
                    {c.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-7">{c.lead}</p>
                <p className="mt-3 text-sm">
                  <Link
                    href={`/column/${c.slug}`}
                    prefetch={false}
                    className="font-bold text-primary-text underline underline-offset-4"
                  >
                    コラムを読む
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
