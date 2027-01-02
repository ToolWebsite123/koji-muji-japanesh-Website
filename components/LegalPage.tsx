import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { formatContentDate } from "@/lib/content-dates";
import { webPageJsonLd } from "@/lib/seo";
import { LEGAL_UPDATED, SITE_NAME } from "@/lib/site";

// Shared frame for legal and help pages (PRD F8). When `path` and
// `description` are given (the page's own canonical path and meta
// description), the page also carries WebPage + BreadcrumbList JSON-LD
// matching the visible breadcrumbs (audit M2).
export default function LegalPage({
  title,
  lead,
  showUpdated = true,
  updated,
  path,
  description,
  children,
}: {
  title: string;
  lead?: string;
  showUpdated?: boolean;
  // Explicit 最終更新日 as an ISO date ("2027-01-01", e.g. a
  // lib/content-dates.ts entry); defaults to the legal-pages date.
  // Always rendered through formatContentDate, so every legal/help page
  // shows the same YYYY年M月D日 format.
  updated?: string;
  path?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto flex w-full max-w-[1920px] flex-col px-4 py-8 md:px-8">
      {path && description && (
        <JsonLd
          data={webPageJsonLd({
            path,
            name: `${title}｜${SITE_NAME}`,
            description,
            breadcrumb: [
              { name: SITE_NAME, path: "/" },
              { name: title, path },
            ],
          })}
        />
      )}
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: title }]} className="mb-4" />
      <header className="flex max-w-[880px] flex-col gap-2 border-b border-line pb-5">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {lead && <p className="text-sm text-muted">{lead}</p>}
        {showUpdated && (
          <p className="text-xs text-muted">
            最終更新日：
            <time dateTime={updated ?? LEGAL_UPDATED}>{formatContentDate(updated ?? LEGAL_UPDATED)}</time>
          </p>
        )}
      </header>
      <div className="legal max-w-[880px]">{children}</div>
    </article>
  );
}
