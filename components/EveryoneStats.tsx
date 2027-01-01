"use client";

// みんなの今日の結果 (Hook A + D, Phase A): real aggregate counts from
// /api/stats/today only. If the API fails, this section renders nothing —
// a made-up number is never shown. Percentages come from the real counts.

import { useEffect, useState } from "react";
import { KIKKYO_ACCENT, KIKKYO_BADGE, KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { percentShares, type PublicStats } from "@/lib/stats-calc";

function MixBars({ counts, label }: { counts: PublicStats["todayByKikkyo"]; label: string }) {
  const shares = percentShares(counts);
  const total = KIKKYO_ORDER.reduce((s, k) => s + counts[k], 0);
  if (total === 0) {
    return <p className="text-sm text-muted">まだ引いた人がいません。最初のひとりになれます。</p>;
  }
  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {KIKKYO_ORDER.map((k) => (
        <li key={k} className="flex items-center gap-2 text-sm">
          <span className={`w-16 shrink-0 rounded-full px-2 py-0.5 text-center font-display text-xs font-bold ${KIKKYO_BADGE[k]}`}>
            {KIKKYO_LABEL[k]}
          </span>
          <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-soft" aria-hidden="true">
            <span className="block h-full rounded-full" style={{ width: `${shares[k]}%`, background: KIKKYO_ACCENT[k] }} />
          </span>
          <span className="w-20 shrink-0 text-right tabular-nums">
            {shares[k]}%<span className="text-muted">（{counts[k]}人）</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function EveryoneStats() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/stats/today")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (alive) setStats(d as PublicStats);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (failed) return null;

  return (
    <section aria-labelledby="minna-no-kekka" className="flex flex-col gap-4">
      <h2 id="minna-no-kekka" className="content-h2">
        <span aria-hidden="true" className="content-h2-bar" />
        みんなの今日の結果
      </h2>
      {!stats ? (
        <div aria-live="polite" aria-busy="true">
          <p className="sr-only">今日の集計を読みこんでいます…</p>
          {/* Skeleton shaped like the two result cards, so the section
              does not jump when the real counts arrive. The pulse is
              stilled by the global prefers-reduced-motion rule. */}
          <div aria-hidden="true" className="grid animate-pulse gap-4 lg:grid-cols-2">
            <div className="rounded-card-lg border border-line bg-surface p-5">
              <div className="h-4 w-32 rounded-full bg-soft" />
              <div className="mt-3 h-10 w-24 rounded-card-sm bg-soft" />
              <div className="mt-3 h-4 w-48 max-w-full rounded-full bg-soft" />
              <div className="mt-3 h-12 w-full rounded-card bg-soft" />
            </div>
            <div className="flex flex-col gap-5 rounded-card-lg border border-line bg-surface p-5">
              {[0, 1].map((group) => (
                <div key={group}>
                  <div className="mb-2 h-5 w-32 rounded-full bg-soft" />
                  <div className="flex flex-col gap-2">
                    {KIKKYO_ORDER.map((k) => (
                      <div key={k} className="flex items-center gap-2">
                        <div className="h-5 w-16 shrink-0 rounded-full bg-soft" />
                        <div className="h-2.5 min-w-0 flex-1 rounded-full bg-soft" />
                        <div className="h-4 w-20 shrink-0 rounded-full bg-soft" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-card-lg border border-line bg-surface p-5">
            <p className="text-sm text-muted">今日ひかれた恋みくじ</p>
            <p className="mt-1">
              <span className="font-display text-4xl font-extrabold text-primary-text">{stats.draws.toLocaleString("ja-JP")}</span>
              <span className="text-muted"> 通</span>
            </p>
            <p className="mt-1 text-sm text-muted">
              今月は合計 {stats.monthDraws.toLocaleString("ja-JP")} 通ひかれています。
            </p>
            {stats.specialDay && stats.daidaikichiLeft !== null ? (
              <p className="mt-3 rounded-card bg-soft px-4 py-3 text-sm" aria-live="polite">
                今日は大大吉が出る日です。サイト全体で1日3通までで、<strong>あと{stats.daidaikichiLeft}通</strong>残っています。
              </p>
            ) : (
              <p className="mt-3 rounded-card bg-soft px-4 py-3 text-sm">
                大大吉は大安と行事の日だけ、サイト全体で1日3通まで出ます。今日はその日ではありません。
              </p>
            )}
            <p className="mt-3 text-xs text-muted">
              数字は実際に引かれた恋みくじの集計です。誰が引いたかは分かりません。日本時間の朝4時に切りかわります。
            </p>
          </div>
          <div className="flex flex-col gap-5 rounded-card-lg border border-line bg-surface p-5">
            <div>
              <h3 className="mb-2 font-display font-extrabold">今日の運勢の割合</h3>
              <MixBars counts={stats.todayByKikkyo} label="今日の運勢の割合" />
            </div>
            <div>
              <h3 className="mb-2 font-display font-extrabold">今月の運勢の割合</h3>
              <MixBars counts={stats.monthByKikkyo} label="今月の運勢の割合" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
