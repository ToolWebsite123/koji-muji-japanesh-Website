"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DrawStartLink from "@/components/DrawStartLink";
import { OmikujiIcon } from "@/components/icons";
import KikkyoIcon from "@/components/KikkyoIcon";
import { loadHistory } from "@/lib/history";
import { KIKKYO_ACCENT, KIKKYO_BADGE, KIKKYO_LABEL, KIKKYO_ORDER, type Kikkyo } from "@/lib/kikkyo";
import {
  type CatalogItem,
  collectionStats,
  loadProgress,
  type Progress,
  saveProgress,
  syncFromHistory,
} from "@/lib/progress";
import { fortuneDay } from "@/lib/time";
import { BadgeList, StreakCard } from "./StreakAndBadges";


type Filter = "all" | Kikkyo | "seasonal";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "すべて" },
  ...KIKKYO_ORDER.map((k) => ({ id: k, label: KIKKYO_LABEL[k] })),
  { id: "seasonal", label: "季節限定" },
];

export default function CollectionGrid({ catalog }: { catalog: CatalogItem[] }) {
  // null = not loaded yet (localStorage is only readable in the browser)
  const [progress, setProgress] = useState<Progress | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  // Show the letters a page at a time (427 cards at once is a very long scroll)
  const [visible, setVisible] = useState(48);

  useEffect(() => {
    // Older history entries (before the 図鑑 existed) are added here once
    const synced = syncFromHistory(loadProgress(), loadHistory(), catalog);
    saveProgress(synced);
    setProgress(synced);
  }, [catalog]);

  if (!progress) return <p className="py-10 text-center text-sm text-muted">読み込み中…</p>;

  const stats = collectionStats(catalog, progress);
  const percent = stats.total ? Math.round((stats.got / stats.total) * 100) : 0;
  const shown = catalog.filter((c) =>
    filter === "all" ? true : filter === "seasonal" ? c.seasonal : c.k === filter,
  );
  // Letters that already arrived come first, sealed ones after
  const ordered = [...shown].sort((a, b) => Number(Boolean(progress.got[b.id])) - Number(Boolean(progress.got[a.id])));
  const page = ordered.slice(0, visible);

  const today = fortuneDay();

  return (
    <>
      <StreakCard progress={progress} today={today} />

      <h2 className="-mb-3 text-center font-bold">届いた恋文</h2>
      <section aria-label="集めた数" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
        <p className="text-center">
          <span className="font-display text-3xl font-bold text-primary-text">{stats.got}</span>
          <span className="text-lg text-muted"> / {stats.total}</span>
        </p>
        <div
          role="progressbar"
          aria-label="図鑑の達成率"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-2 overflow-hidden rounded-full bg-soft"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
        <dl className="grid grid-cols-4 gap-x-2 gap-y-3 text-center text-sm">
          {KIKKYO_ORDER.map((k) => (
            <div key={k} className="flex flex-col items-center gap-1">
              <dt className={`rounded-full px-3 font-display text-xs font-bold ${KIKKYO_BADGE[k]}`}>{KIKKYO_LABEL[k]}</dt>
              <dd>
                {stats.byKikkyo[k].got}
                <span className="text-muted"> / {stats.byKikkyo[k].total}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div role="group" aria-label="しぼりこみ" className="flex flex-wrap justify-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => { setFilter(f.id); setVisible(48); }}
            className={`tap shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
              filter === f.id
                ? "border-primary bg-primary text-white"
                : "border-line bg-surface text-ink hover:bg-soft"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">この条件の恋みくじはまだありません。</p>
      ) : (
        <ul aria-label="恋みくじ一覧" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {page.map((c) => {
            const got = progress.got[c.id];
            if (!got) {
              return (
                <li
                  key={c.id}
                  className="envelope-sealed flex min-h-36 flex-col items-center justify-end gap-0.5 rounded-card-sm p-3 pt-16 text-muted"
                >
                  {/* A sealed letter, not a lock: it simply has not arrived yet. Nothing needs login, payment or ads. */}
                  <span className="text-xs font-bold">{KIKKYO_LABEL[c.k]}</span>
                  <span className="text-[11px]">まだ出会っていない</span>
                  {c.seasonal && <span className="text-[11px]">季節限定</span>}
                </li>
              );
            }
            return (
              <li key={c.id}>
                <Link
                  href={got.s ? `/result/${got.s}` : "/season"}
                  prefetch={false}
                  className="letter-paper flex min-h-36 h-full flex-col gap-2 rounded-card-sm border border-line p-3 shadow-sm transition-transform hover:-translate-y-0.5"
                  style={{ borderTop: `4px solid ${KIKKYO_ACCENT[c.k]}` }}
                >
                  <span className={`flex items-center gap-1 self-start rounded-full px-2.5 font-display text-xs font-bold ${KIKKYO_BADGE[c.k]}`}>
                    <KikkyoIcon kikkyo={c.k} className="h-3.5 w-3.5 rounded-full bg-white/85 p-px" />
                    {KIKKYO_LABEL[c.k]}
                  </span>
                  <span className="flex-1 text-sm leading-relaxed">
                    {got.l.map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                  <span className="text-[11px] text-muted">
                    {got.n > 1 ? `${got.n}回ひきました` : "1回ひきました"}
                    {c.seasonal && "・季節限定"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {visible < shown.length && (
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => setVisible((v) => v + 48)}
            className="tap rounded-full border border-line bg-surface px-8 py-3 text-sm font-bold text-primary-text hover:bg-soft"
          >
            もっと見る（あと{shown.length - visible}枚）
          </button>
          <p className="text-xs text-muted" aria-live="polite">
            {page.length} / {shown.length}枚を表示中
          </p>
        </div>
      )}

      {stats.got === 0 && (
        <DrawStartLink
          href="/draw"
          prefetch={false}
          source="collection"
          className="tap flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark"
        >
          <OmikujiIcon className="h-6 w-6" />
          恋みくじをひいて集める
        </DrawStartLink>
      )}
      <BadgeList progress={progress} today={today} />
    </>
  );
}
