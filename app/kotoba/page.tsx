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
  const meta = await withSeo(kotobaHref(f), {
    title: `${title}${page}｜${SITE_NAME}`,
    description: `恋ことみくじに入っている${FORTUNES.length}の恋みくじの言葉を、運勢と恋の状況で探せます。それぞれの言葉に、解説と次の一歩つき。`,
  });
  // Filtered lists are for visitors; only the plain list (and its pages) is for search engines
  return f.kikkyo || f.status || f.q ? { ...meta, robots: { index: false, follow: true } } : meta;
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

      <form method="get" action="/kotoba" role="search" className="flex gap-2">
        {filter.kikkyo && <input type="hidden" name="kikkyo" value={filter.kikkyo} />}
        {filter.status && <input type="hidden" name="status" value={filter.status} />}
        <label htmlFor="kotoba-q" className="sr-only">
          言葉をさがす
        </label>
        <input
          id="kotoba-q"
          name="q"
          type="search"
          defaultValue={filter.q}
          placeholder="言葉でさがす（例：笑顔）"
          className="tap min-w-0 flex-1 rounded-full border border-line bg-surface px-5 text-base text-ink placeholder:text-muted"
        />
        <button type="submit" className="tap shrink-0 rounded-full bg-primary px-6 font-bold text-white hover:bg-primary-dark">
          さがす
        </button>
        {filter.q && (
          <Link href={kotobaHref({ kikkyo: filter.kikkyo, status: filter.status })} className="tap flex shrink-0 items-center rounded-full border border-line bg-surface px-4 text-sm font-bold text-primary-text hover:bg-soft">
            クリア
          </Link>
        )}
      </form>

      <section aria-label="運勢でしぼりこむ" className="flex flex-col gap-2">
        <h2 className="text-sm font-bold text-muted-2">運勢</h2>
        <div className="flex flex-wrap gap-2">
          <Chip href={kotobaHref({ status: filter.status, q: filter.q })} active={!filter.kikkyo}>すべて</Chip>
          {KIKKYO_ORDER.map((k) => (
            <Chip key={k} href={kotobaHref({ kikkyo: k, status: filter.status, q: filter.q })} active={filter.kikkyo === k}>
              {KIKKYO_LABEL[k]}
            </Chip>
          ))}
        </div>
      </section>

      <section aria-label="恋の状況でしぼりこむ" className="flex flex-col gap-2">
        <h2 className="text-sm font-bold text-muted-2">恋の状況</h2>
        <div className="flex flex-wrap gap-2">
          <Chip href={kotobaHref({ kikkyo: filter.kikkyo, q: filter.q })} active={!filter.status}>すべて</Chip>
          {KOTOBA_STATUSES.map((s) => (
            <Chip key={s.id} href={kotobaHref({ kikkyo: filter.kikkyo, status: s.id, q: filter.q })} active={filter.status === s.id}>
              {s.label}
            </Chip>
          ))}
        </div>
      </section>

      <p className="text-sm text-muted" aria-live="polite">
        {total}件の言葉{pages > 1 && `（${page} / ${pages}ページ）`}
      </p>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-8 text-center">
          <p className="text-sm text-muted">「{filter.q}」に合う言葉は見つかりませんでした。別の言葉でさがしてみてね。</p>
          <Link href="/kotoba" className="tap flex items-center rounded-full border border-line bg-soft px-6 text-sm font-bold text-primary-text hover:bg-surface">
            すべての言葉を見る
          </Link>
        </div>
      ) : (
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
      )}

      {pages > 1 && (
        <nav aria-label="ページ" className="flex flex-wrap items-center justify-center gap-2">
          {page > 1 && (
            <Chip href={kotobaHref({ ...filter, page: page - 1 })} active={false}>
              ← 前へ
            </Chip>
          )}
          {[...new Set([1, page - 1, page, page + 1, pages].filter((p) => p >= 1 && p <= pages))]
            .sort((a, b) => a - b)
            .flatMap((p, i, arr) => [
              ...(i > 0 && p - arr[i - 1] > 1
                ? [<span key={`gap-${p}`} aria-hidden="true" className="px-1 text-muted">…</span>]
                : []),
              <Chip key={p} href={kotobaHref({ ...filter, page: p })} active={p === page}>
                {p}
              </Chip>,
            ])}
          {page < pages && (
            <Chip href={kotobaHref({ ...filter, page: page + 1 })} active={false}>
              次へ →
            </Chip>
          )}
        </nav>
      )}
    </div>
  );
}
