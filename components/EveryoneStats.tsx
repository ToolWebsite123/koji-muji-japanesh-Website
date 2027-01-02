"use client";

// みんなの今日の結果 (Hook A + D, Phase A): real aggregate counts from
// /api/stats/today only — a made-up number is never shown (placeholders
// are "—" until the real counts arrive).
//
// CLS (PageSpeed 2027-01-02: 0.79 mobile / 0.50 desktop): the old
// skeleton -> loaded DOM swap removed a ~770px block and Chrome counted
// it as a layout shift. So this renders ONE structure always; only the
// numbers/bar widths change when the fetch lands, and the grid keeps a
// reserved min-height so nothing below moves.

import { useEffect, useState } from "react";
import { KIKKYO_ACCENT, KIKKYO_BADGE, KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { percentShares, type PublicStats } from "@/lib/stats-calc";

const EMPTY = { daidaikichi: 0, daikichi: 0, chukichi: 0, shokichi: 0, kichi: 0, suekichi: 0, daikyo: 0 };

function MixBars({ counts, label, ready }: { counts: PublicStats["todayByKikkyo"]; label: string; ready: boolean }) {
  const shares = percentShares(counts);
  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {KIKKYO_ORDER.map((k) => (
        <li key={k} className="flex items-center gap-2 text-sm">
          <span className={`w-16 shrink-0 rounded-full px-2 py-0.5 text-center font-display text-xs font-bold ${KIKKYO_BADGE[k]}`}>
            {KIKKYO_LABEL[k]}
          </span>
          <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-soft" aria-hidden="true">
            <span className="block h-full rounded-full" style={{ width: ready ? `${shares[k]}%` : "0%", background: KIKKYO_ACCENT[k] }} />
          </span>
          <span className="w-20 shrink-0 text-right tabular-nums">
            {ready ? <>{shares[k]}%<span className="text-muted">（{counts[k]}人）</span></> : "—"}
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
      .then((d) => { if (alive) setStats(d as PublicStats); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, []);

  const ready = stats !== null;
  return (
    <section aria-labelledby="minna-no-kekka" className="flex flex-col gap-4" aria-busy={!ready && !failed}>
      <h2 id="minna-no-kekka" className="content-h2">
        <span aria-hidden="true" className="content-h2-bar" />
        みんなの今日の結果
      </h2>
      <div className="grid min-h-[48.25rem] gap-4 lg:min-h-[30.75rem] lg:grid-cols-2">
        <div className="rounded-card-lg border border-line bg-surface p-5">
          <p className="text-sm text-muted">今日ひかれた恋みくじ</p>
          <p className="mt-1">
            <span className="font-display text-4xl font-extrabold text-primary-text">{ready ? stats.draws.toLocaleString("ja-JP") : "—"}</span>
            <span className="text-muted"> 通</span>
          </p>
          <p className="mt-1 text-sm text-muted">
            {failed ? "今日の集計は今は表示できません。" : <>今月は合計 {ready ? stats.monthDraws.toLocaleString("ja-JP") : "—"} 通ひかれています。</>}
          </p>
          <p className="mt-3 rounded-card bg-soft px-4 py-3 text-sm" aria-live="polite">
            {ready && stats.specialDay && stats.daidaikichiLeft !== null
              ? <>今日は大大吉が出る日です。サイト全体で1日3通までで、<strong>あと{stats.daidaikichiLeft}通</strong>残っています。</>
              : "大大吉は大安と行事の日だけ、サイト全体で1日3通まで出ます。"}
          </p>
          <p className="mt-3 text-xs text-muted">
            数字は実際に引かれた恋みくじの集計です。誰が引いたかは分かりません。日本時間の朝4時に切りかわります。
          </p>
        </div>
        <div className="flex flex-col gap-5 rounded-card-lg border border-line bg-surface p-5">
          <div>
            <h3 className="mb-2 font-display font-extrabold">今日の運勢の割合</h3>
            <MixBars counts={stats?.todayByKikkyo ?? EMPTY} label="今日の運勢の割合" ready={ready} />
          </div>
          <div>
            <h3 className="mb-2 font-display font-extrabold">今月の運勢の割合</h3>
            <MixBars counts={stats?.monthByKikkyo ?? EMPTY} label="今月の運勢の割合" ready={ready} />
          </div>
        </div>
      </div>
    </section>
  );
}
