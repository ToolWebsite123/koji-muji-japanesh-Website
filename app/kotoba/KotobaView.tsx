import Link from "next/link";
import ApprovedUserFortunes from "./ApprovedUserFortunes";
import Breadcrumbs from "@/components/Breadcrumbs";
import KikkyoIcon from "@/components/KikkyoIcon";
import { KIKKYO_ACCENT, KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import {
  filterKotoba,
  KOTOBA_STATUSES,
  kotobaHref,
  kotobaLine,
  type KotobaFilter,
} from "@/lib/kotoba";

// The /kotoba list UI for one filter. Rendered on the server with the plain
// (unfiltered) filter for the prerendered HTML, and in the browser by
// KotobaIndex with the filter from the address (?kikkyo=…&status=…&q=…).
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

export default function KotobaView({ filter }: { filter: KotobaFilter }) {
  const { items, total, pages, page } = filterKotoba(filter);

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6 px-4 py-6">
      <Breadcrumbs items={[{ name: "恋ことみくじ", href: "/" }, { name: "恋みくじの言葉" }]} className="-mb-2" />
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋みくじの言葉</h1>
        <p className="text-sm text-muted">
          恋ことみくじに入っている、すべての恋文の言葉です。
          <br />
          運勢と恋の状況でしぼりこめます。
        </p>
      </header>
      <div className="flex flex-col gap-3 leading-8 text-ink/90">
        <p>ここは、恋ことみくじの言葉の図書館です。大大吉から大凶まで、すべての恋文を運勢と恋の状況で探せます。気になる言葉を開くと、解説と次の一歩、似た言葉も読めます。</p>
        <p>今日の結果を待たずに読みたい日や、前に出会った言葉を探したい日にどうぞ。読者が投稿し、運営が承認した「みんなの恋ことば」もこのページの下に並びます。</p>
      </div>

      <form method="get" action="/kotoba" role="search" className="flex gap-2">
        {filter.kikkyo && <input type="hidden" name="kikkyo" value={filter.kikkyo} />}
        {filter.status && <input type="hidden" name="status" value={filter.status} />}
        <label htmlFor="kotoba-q" className="sr-only">
          言葉をさがす
        </label>
        <input
          key={filter.q}
          id="kotoba-q"
          name="q"
          type="search"
          defaultValue={filter.q}
          placeholder="言葉でさがす（例：笑顔）"
          className="tap min-w-0 flex-1 rounded-full border border-field-line bg-surface px-5 text-base text-ink placeholder:text-muted"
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
        <p className="text-sm font-bold text-muted-2">運勢</p>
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
        <p className="text-sm font-bold text-muted-2">恋の状況</p>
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
              <span className="text-base font-bold leading-relaxed">{kotobaLine(f)}</span>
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

      <ApprovedUserFortunes />
    </div>
  );
}
