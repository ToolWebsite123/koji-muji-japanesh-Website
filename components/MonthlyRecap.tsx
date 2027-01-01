"use client";

// Monthly recap card （今月のまとめ）: reads only the on-device history
// (lib/history.ts) and can turn it into a share image in the browser
// (lib/recap-image.ts). No nickname, nothing sent to the server.
// Not wired into a page yet — drop it where the owner wants it.

import { useEffect, useMemo, useRef, useState } from "react";
import ImagePreview from "@/components/ImagePreview";
import { loadHistory, type HistoryEntry } from "@/lib/history";
import { KIKKYO_ACCENT, KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { availableRecapMonths, makeMonthlyRecapImage, summarizeMonthlyRecap } from "@/lib/recap-image";

export default function MonthlyRecap() {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null); // null = still reading
  const [month, setMonth] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(null);
  const previewUrl = useRef<string | null>(null);

  useEffect(() => {
    const history = loadHistory();
    setEntries(history);
    setMonth(availableRecapMonths(history)[0] ?? "");
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

  const months = useMemo(() => (entries ? availableRecapMonths(entries) : []), [entries]);
  const summary = useMemo(
    () => (entries && month ? summarizeMonthlyRecap(entries, month) : null),
    [entries, month],
  );

  async function makeImage() {
    if (!entries || !month || busy) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await makeMonthlyRecapImage(entries, { month, host: window.location.host });
      const file = new File([blob], `koikoto-recap-${month}.png`, { type: "image/png" });
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = URL.createObjectURL(blob);
      setPreview({ url: previewUrl.current, file });
    } catch {
      setError("画像をつくれませんでした。もう一度ためしてみてね。");
    } finally {
      setBusy(false);
    }
  }

  if (entries === null) return null; // reading localStorage; avoid a flash of the empty state

  if (!summary || summary.total === 0) {
    return (
      <section
        aria-labelledby="monthly-recap-title"
        className="flex w-full flex-col gap-3 rounded-card border border-line bg-surface p-4 text-left"
      >
        <h2 id="monthly-recap-title" className="font-bold">
          今月のまとめ
        </h2>
        <p className="text-sm text-muted">
          まだ記録がありません。おみくじを引くと、この端末の中の記録から月のまとめと画像がつくれます。
        </p>
        <a
          href="/draw"
          className="tap rounded-full bg-primary px-4 py-3 text-center font-bold text-white transition-colors hover:bg-primary-dark"
        >
          今日のおみくじを引く
        </a>
      </section>
    );
  }

  const max = Math.max(1, ...KIKKYO_ORDER.map((k) => summary.counts[k]));

  return (
    <section
      aria-labelledby="monthly-recap-title"
      className="flex w-full flex-col gap-4 rounded-card border border-line bg-surface p-4 text-left"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="monthly-recap-title" className="font-bold">
          {summary.monthLabel}のまとめ
        </h2>
        {months.length > 1 && (
          <label className="flex items-center gap-2 text-sm text-muted">
            月を選ぶ
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="tap rounded-full border border-field-line bg-surface px-3 py-2 font-bold text-ink"
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {m.slice(0, 4)}年{Number(m.slice(5, 7))}月
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {(
          [
            ["引いた日数", `${summary.daysDrawn}日`],
            ["大安の日", `${summary.taianDays}日`],
            ["連続記録", `${summary.longestStreak}日`],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-card-sm bg-soft px-2 py-3">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-xl font-bold text-primary-text">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="text-sm text-ink">
        いちばん良い結果は
        <strong>{summary.best ? KIKKYO_LABEL[summary.best] : "—"}</strong>
        、いちばん多かった結果は
        <strong>{summary.mostCommon ? KIKKYO_LABEL[summary.mostCommon] : "—"}</strong>
        でした。
      </p>

      <ul className="flex flex-col gap-1.5" aria-label="結果の内訳">
        {KIKKYO_ORDER.map((k) => (
          <li key={k} className="flex items-center gap-2 text-sm">
            <span className="w-12 shrink-0 text-right font-bold">{KIKKYO_LABEL[k]}</span>
            <span className="h-3.5 flex-1 overflow-hidden rounded-full bg-line/60" aria-hidden="true">
              <span
                className="block h-full rounded-full"
                style={{
                  width: `${(summary.counts[k] / max) * 100}%`,
                  backgroundColor: KIKKYO_ACCENT[k],
                  minWidth: summary.counts[k] > 0 ? "0.875rem" : 0,
                }}
              />
            </span>
            <span className="w-10 shrink-0 text-muted">{summary.counts[k]}回</span>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="text-sm font-bold text-primary-text">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={makeImage}
        disabled={busy}
        className="tap rounded-full bg-primary px-4 py-3 font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
      >
        {busy ? "画像をつくっています…" : "まとめ画像をつくる"}
      </button>
      <p className="text-xs text-muted">記録はこの端末の中だけにあります。画像に名前は入りません。</p>

      {preview && (
        <ImagePreview
          title={`${summary.monthLabel}のまとめ`}
          url={preview.url}
          file={preview.file}
          onClose={() => setPreview(null)}
        />
      )}
    </section>
  );
}
