import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqList from "@/components/FaqList";
import Kotori from "@/components/Kotori";
import { COLUMNS, COLUMNS_UPDATED, COLUMN_HUB, getColumn } from "@/lib/columns";
import { OG_PAGES } from "@/lib/og-manifest";
import { absoluteUrl, organizationNode, organizationRef, withSeo } from "@/lib/seo";

// One column per keyword (lib/columns.ts), prerendered at build time and
// edge-cached; an unknown slug is a plain 404, never a per-request render.
// FAQ JSON-LD is the exact visible FAQ text (same pattern as /worry/[slug]).
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return COLUMNS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const column = getColumn(slug);
  if (!column) return {};
  return withSeo(`/column/${column.slug}`, {
    title: column.metaTitle,
    description: column.metaDescription,
  }, OG_PAGES[`column-${column.slug}`]);
}

export default async function ColumnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const column = getColumn(slug);
  if (!column) notFound();

  const url = absoluteUrl(`/column/${column.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: COLUMN_HUB.title, item: absoluteUrl("/column") },
          { "@type": "ListItem", position: 3, name: column.title, item: url },
        ],
      },
      {
        "@type": "Article",
        "@id": url,
        headline: column.title,
        description: column.metaDescription,
        inLanguage: "ja",
        url,
        datePublished: COLUMNS_UPDATED,
        dateModified: COLUMNS_UPDATED,
        author: organizationRef(),
        publisher: organizationRef(),
        isPartOf: { "@id": absoluteUrl("/#website") },
        mainEntityOfPage: url,
      },
      {
        "@type": "FAQPage",
        mainEntity: column.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      organizationNode(),
    ],
  };

  const related = column.relatedSlugs
    .map((s) => getColumn(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-4 py-6 md:px-8">
      <Breadcrumbs
        items={[
          { name: "恋ことみくじ", href: "/" },
          { name: COLUMN_HUB.title, href: "/column" },
          { name: column.title },
        ]}
      />
      <script
        type="application/ld+json"
        // Static content from lib/columns.ts only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article className="mx-auto flex w-full max-w-[960px] flex-col gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <Kotori mood="smile" carry="letter" className="h-16 w-20" />
          <p className="text-xs font-bold text-primary-text">
            {column.category}・{column.seasonLabel}
          </p>
          <h1 className="font-display text-2xl font-extrabold tracking-wide md:text-3xl">{column.title}</h1>
          <p className="max-w-[960px] text-left text-sm leading-7 text-muted sm:text-center">{column.lead}</p>
          <p className="text-xs tabular-nums text-muted">
            <time dateTime={COLUMNS_UPDATED}>{COLUMNS_UPDATED.replaceAll("-", "/")}</time> 更新
          </p>
        </header>

        {column.sections.map((section) => (
          <section
            key={section.heading}
            aria-labelledby={`column-section-${section.heading}`}
            className="rounded-card-lg border border-line bg-surface p-5"
          >
            <h2 id={`column-section-${section.heading}`} className="font-display text-lg font-extrabold">
              {section.heading}
            </h2>
            {section.paragraphs.map((p) => (
              <p key={p} className="mt-3 text-sm leading-7">
                {p}
              </p>
            ))}
            {section.list ? (
              <ul className="mt-3 flex flex-col gap-2 text-sm leading-7">
                {section.list.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-primary-text">
                      ・
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <nav aria-label="関連ページ" className="flex flex-wrap justify-center gap-2">
          {column.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={false}
              className="tap rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold transition-colors hover:bg-soft"
            >
              {l.label} →
            </Link>
          ))}
        </nav>

        <section aria-labelledby="faq-title" className="flex flex-col gap-3">
          <h2 id="faq-title" className="font-display text-lg font-extrabold">
            よくある質問
          </h2>
          <FaqList items={column.faqs} />
        </section>

        <section aria-labelledby="related-title" className="flex flex-col gap-3">
          <h2 id="related-title" className="font-display text-lg font-extrabold">
            ほかのコラム
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {related.map((c) => (
              <li key={c.slug} className="rounded-card-lg border border-line bg-surface p-5">
                <p className="text-xs font-bold text-primary-text">{c.seasonLabel}</p>
                <h3 className="mt-1 font-display font-extrabold">
                  <Link href={`/column/${c.slug}`} prefetch={false} className="underline-offset-4 hover:underline">
                    {c.title}
                  </Link>
                </h3>
              </li>
            ))}
          </ul>
          <p className="text-center text-sm">
            <Link href="/column" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
              恋のコラム一覧へ →
            </Link>
          </p>
        </section>
      </article>
    </div>
  );
}
