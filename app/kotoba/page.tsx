import type { Metadata } from "next";
import Link from "next/link";
import KikkyoIcon from "@/components/KikkyoIcon";
import { FORTUNES } from "@/lib/fortunes";
import { KIKKYO_ACCENT, KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { filterKotoba, KOTOBA_STATUSES, kotobaHref, kotobaLine, parseKotobaFilter, statusLabel } from "@/lib/kotoba";
import { withSeo } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseKotobaFilter(await searchParams);
  const parts = [f.kikkyo && KIKKYO_LABEL[f.kikkyo], f.status && statusLabel(f.status)].filter(Boolean).join("・");
  const title = parts ? `${parts}の恋みくじの言葉一覧` : "恋みくじの言葉一覧";
  const page = f.page > 1 ? `（${f.page}ページ目）` : "";
  const meta = withSeo(kotobaHref(f), {
    title: `${title}${page}｜${SITE_NAME}`,
    description: `恋ことみくじに入っている${FORTUNES.length}の恋みくじの言葉を、運勢と恋の状況で探せます。それぞれの言葉に、解説と次の一歩つき。`,
  });
  // Filtered lists are for visitors; only the plain list (and its pages) is for search engines
  return f.kikkyo || f.status ? { ...meta, robots: { index: false, follow: true } } : meta;
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`tap inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm ${
        active ? "border-primary bg-primary font-bold text-white" : "border-line bg-surface text-muted-2 hover:bg-soft"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function KotobaIndex({ searchParams }: Props) {
  const filter = parseKotobaFilter(await searchParams);
  const { items, total, pages, page } = filterKotoba(filter);

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋みくじの言葉</h1>
        <p className="text-sm text-muted">
          恋ことみくじに入っている、すべての恋文の言葉です。
          <br />
          運勢と恋の状況でしぼりこめます。
        </p>
      </header>

      <section aria-label="運勢でしぼりこむ" className="flex flex-col gap-2">
        <h2 className="text-sm font-bold text-muted-2">運勢</h2>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip href={kotobaHref({ status: filter.status })} active={!filter.kikkyo}>すべて</Chip>
          {KIKKYO_ORDER.map((k) => (
            <Chip key={k} href={kotobaHref({ kikkyo: k, status: filter.status })} active={filter.kikkyo === k}>
              {KIKKYO_LABEL[k]}
            </Chip>
          ))}
        </div>
      </section>

      <section aria-label="恋の状況でしぼりこむ" className="flex flex-col gap-2">
        <h2 className="text-sm font-bold text-muted-2">恋の状況</h2>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip href={kotobaHref({ kikkyo: filter.kikkyo })} active={!filter.status}>すべて</Chip>
          {KOTOBA_STATUSES.map((s) => (
            <Chip key={s.id} href={kotobaHref({ kikkyo: filter.kikkyo, status: s.id })} active={filter.status === s.id}>
              {s.label}
            </Chip>
          ))}
        </div>
      </section>

      <p className="text-sm text-muted" aria-live="polite">
        {total}件の言葉{pages > 1 && `（${page} / ${pages}ページ）`}
      </p>

      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((f) => (
          <li key={f.id}>
            <Link
              href={`/kotoba/${f.id}`}
              className="letter-paper flex h-full flex-col gap-2 rounded-card border border-line p-4 transition-shadow hover:shadow-md"
              style={{ borderTop: `4px solid ${KIKKYO_ACCENT[f.kikkyo]}` }}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-muted-2">
                <KikkyoIcon kikkyo={f.kikkyo} className="h-4 w-4" />
                {KIKKYO_LABEL[f.kikkyo]}
              </span>
              <span className="font-display text-base font-bold leading-relaxed">{kotobaLine(f)}</span>
            </Link>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <nav aria-label="ページ" className="flex flex-wrap justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Chip key={p} href={kotobaHref({ ...filter, page: p })} active={p === page}>
              {p}
            </Chip>
          ))}
        </nav>
      )}
    </div>
  );
}
