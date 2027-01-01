import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "next/link";
import Kotori from "@/components/Kotori";
import GuideSteps from "@/components/GuideSteps";
import { OG_PAGES } from "@/lib/og-manifest";
import { absoluteUrl, withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { TOOL_GROUPS, TOOLS } from "@/lib/tools";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return withSeo("/tools", {
    title: `占い・診断いちらん｜恋みくじ・恋愛タイプ・ソウルメイト｜${SITE_NAME}`,
    description: `恋ことみくじの${TOOLS.length}の占い・診断とツールをまとめました。恋みくじ、相性みくじ、恋愛タイプ診断、ソウルメイト診断、印刷できる恋みくじなど。すべて無料・登録なし。`,
  }, OG_PAGES["tools"]);
}

export default function ToolsPage() {
  const byHref = new Map(TOOLS.map((t) => [t.href, t]));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "占い・診断いちらん",
        numberOfItems: TOOLS.length,
        itemListElement: TOOLS.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.title,
          description: t.text,
          url: absoluteUrl(t.href),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "占い・診断いちらん", item: absoluteUrl("/tools") },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-6">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "占い・診断いちらん" }]} />
      <script
        type="application/ld+json"
        // Static content from lib/tools.ts only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col items-center gap-2 text-center">
        <Kotori mood="happy" carry="letter" className="h-16 w-20" />
        <h1 className="text-2xl font-extrabold">占い・診断いちらん</h1>
        <p className="max-w-[720px] text-sm leading-7 text-muted">
          恋ことみくじの占い・診断いちらんは、一日ひとつの恋みくじをはじめ、相性診断、恋愛タイプ診断、タロット、血液型相性など{TOOLS.length}の占い・診断をまとめたページです。どれも無料で、登録やログインなしにそのまま使えます。気になるものから、気分に合わせて選んでください。
        </p>
      </header>
      <GuideSteps slug="tools" />
      {TOOL_GROUPS.map((group) => (
        <section key={group.title} aria-labelledby={`tools-${group.title}`} className="flex flex-col gap-3">
          <h2 id={`tools-${group.title}`} className="font-display text-lg font-extrabold">
            {group.title}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.hrefs.map((href) => {
              const t = byHref.get(href);
              if (!t) return null;
              return (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    prefetch={false}
                    className="group flex h-full flex-col gap-2 rounded-card-lg border border-line bg-surface p-5 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-line px-3 py-0.5 text-xs font-bold text-muted-2">{t.tag}</span>
                      <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-0.5">→</span>
                    </span>
                    <span className="font-display text-lg font-extrabold group-hover:text-primary-text">{t.title}</span>
                    <span className="text-sm text-muted">{t.text}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="text-center text-sm">
        <Link href="/worry" prefetch={false} className="font-bold text-primary-text underline underline-offset-4">
          いまの気持ちに寄りそう言葉（片思い・返信待ち・交際中…）
        </Link>
      </p>
      <p className="text-center text-xs text-muted">占い・診断はエンターテインメントです。結果は未来を約束するものではありません。</p>
    </div>
  );
}
