"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DrawStartLink from "@/components/DrawStartLink";
import { OmikujiIcon } from "@/components/icons";
import { loadHistory } from "@/lib/history";
import { KIKKYO_LABEL, type Kikkyo } from "@/lib/kikkyo";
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

const BADGE: Record<Kikkyo, string> = {
  daidaikichi: "bg-gold text-on-gold",
  daikichi: "bg-primary text-white",
  daikyo: "bg-dark-card text-white",
};

type Filter = "all" | Kikkyo | "seasonal";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "すべて" },
  { id: "daidaikichi", label: "大大吉" },
  { id: "daikichi", label: "大吉" },
  { id: "daikyo", label: "大凶" },
  { id: "seasonal", label: "季節限定" },
];

export default function CollectionGrid({ catalog }: { catalog: CatalogItem[] }) {
  // null = not loaded yet (localStorage is only readable in the browser)
  const [progress, setProgress] = useState<Progress | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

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

  const today = fortuneDay();

  return (
    <>
      <StreakCard progress={progress} today={today} />

      <h2 className="-mb-3 text-center font-bold">集めた恋みくじ</h2>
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
        <dl className="grid grid-cols-3 gap-2 text-center text-sm">
          {(["daidaikichi", "daikichi", "daikyo"] as const).map((k) => (
            <div key={k} className="flex flex-col items-center gap-1">
              <dt className={`rounded-full px-3 font-display text-xs font-bold ${BADGE[k]}`}>{KIKKYO_LABEL[k]}</dt>
              <dd>
                {stats.byKikkyo[k].got}
                <span className="text-muted"> / {stats.byKikkyo[k].total}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div role="group" aria-label="しぼりこみ" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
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
        <ul aria-label="恋みくじ一覧" className="grid grid-cols-2 gap-3">
          {shown.map((c) => {
            const got = progress.got[c.id];
            if (!got) {
              return (
                <li
                  key={c.id}
                  className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line bg-soft/50 p-3 text-muted"
                >
                  {/* Not locked: just not drawn yet. Nothing here needs login, payment or ads. */}
                  <span aria-hidden="true" className="font-display text-2xl">
                    ？
                  </span>
                  <span className="text-xs font-bold">{KIKKYO_LABEL[c.k]}</span>
                  <span className="text-[11px]">まだ出会っていない</span>
                  {c.seasonal && <span className="text-[11px]">季節限定</span>}
                </li>
              );
            }
            return (
              <li key={c.id}>
                <Link
                  href={`/result/${got.s}`}
                  prefetch={false}
                  className="flex min-h-36 h-full flex-col gap-2 rounded-card border border-line bg-surface p-3 transition-colors hover:bg-soft"
                >
                  <span className={`self-start rounded-full px-2.5 font-display text-xs font-bold ${BADGE[got.k]}`}>
                    {KIKKYO_LABEL[got.k]}
                  </span>
                  <span className="flex-1 font-display text-sm leading-relaxed">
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
