import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_UPDATED } from "@/lib/site";

// Shared frame for legal and help pages (PRD F8)
export default function LegalPage({
  title,
  lead,
  showUpdated = true,
  updated,
  children,
}: {
  title: string;
  lead?: string;
  showUpdated?: boolean;
  // Explicit 最終更新日 (formatted); defaults to the legal-pages date
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto flex w-full max-w-[1920px] flex-col px-4 py-8 md:px-8">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: title }]} className="mb-4" />
      <header className="flex max-w-[880px] flex-col gap-2 border-b border-line pb-5">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {lead && <p className="text-sm text-muted">{lead}</p>}
        {showUpdated && <p className="text-xs text-muted">最終更新日：{updated ?? LEGAL_UPDATED}</p>}
      </header>
      <div className="legal max-w-[880px]">{children}</div>
    </article>
  );
}
