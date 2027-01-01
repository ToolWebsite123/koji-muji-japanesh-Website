// Pure daily-counts bar chart for the admin analytics view.
// Props in, SVG out: no fetching, no hooks, no client JS needed, so it can
// render inside a server component. The parent supplies the numbers
// (e.g. draws per day); this file only lays them out honestly —
// missing/negative/NaN counts draw as 0, never as invented bars.

export type DailyCount = {
  day: string; // "YYYY-MM-DD" (other labels are shown as-is)
  count: number;
};

export type ChartBar = {
  day: string;
  count: number; // sanitized, >= 0
  x: number;
  y: number;
  width: number;
  height: number;
  isPeak: boolean;
};

export type ChartLayout = {
  bars: ChartBar[];
  max: number;
  total: number;
  peak: DailyCount | null;
};

const VIEW_W = 720;
const VIEW_H = 260;
const PAD = { top: 28, right: 12, bottom: 34, left: 44 };

function sanitize(count: number): number {
  return Number.isFinite(count) && count > 0 ? count : 0;
}

export function layoutDailyBars(
  data: DailyCount[],
  width = VIEW_W,
  height = VIEW_H,
  pad = PAD,
): ChartLayout {
  const clean = data.map((d) => ({ day: d.day, count: sanitize(d.count) }));
  const max = clean.reduce((m, d) => Math.max(m, d.count), 0);
  const total = clean.reduce((sum, d) => sum + d.count, 0);
  const peak = clean.length ? clean.reduce((a, b) => (b.count > a.count ? b : a)) : null;

  const plotW = Math.max(0, width - pad.left - pad.right);
  const plotH = Math.max(0, height - pad.top - pad.bottom);
  const slot = clean.length ? plotW / clean.length : plotW;
  const barW = Math.max(2, Math.min(40, slot * 0.68));

  const bars = clean.map((d, i) => {
    const h = max > 0 ? (d.count / max) * plotH : 0;
    return {
      day: d.day,
      count: d.count,
      x: pad.left + slot * i + (slot - barW) / 2,
      y: pad.top + plotH - h,
      width: barW,
      height: h,
      isPeak: max > 0 && d.count === max,
    };
  });
  return { bars, max, total, peak };
}

function shortDay(day: string): string {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(day);
  return m ? `${Number(m[1])}/${Number(m[2])}` : day;
}

// At most ~7 date labels, always including the first and last day
function labelIndexes(n: number): Set<number> {
  if (n <= 7) return new Set(Array.from({ length: n }, (_, i) => i));
  const step = Math.ceil((n - 1) / 6);
  const set = new Set<number>();
  for (let i = 0; i < n; i += step) set.add(i);
  set.add(n - 1);
  return set;
}

export default function AdminAnalyticsChart({
  data,
  title = "日別の件数",
  unit = "件",
}: {
  data: DailyCount[];
  title?: string;
  unit?: string;
}) {
  const { bars, max, total, peak } = layoutDailyBars(data);
  const plotH = VIEW_H - PAD.top - PAD.bottom;
  const labels = labelIndexes(bars.length);
  const showValues = bars.length <= 14;
  const summary =
    bars.length === 0
      ? `${title}: データがまだありません`
      : `${title}: ${bars.length}日分、合計${total}${unit}` +
        (peak && peak.count > 0 ? `、最大は${peak.day}の${peak.count}${unit}` : "、すべて0" + unit);

  return (
    <figure className="w-full rounded-card border border-line bg-surface p-4">
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-bold">{title}</span>
        <span className="text-sm text-muted">
          合計 {total}
          {unit}
          {peak && peak.count > 0 ? `（最大 ${peak.count}${unit}）` : ""}
        </span>
      </figcaption>

      {bars.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">データがまだありません。</p>
      ) : (
        <>
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="h-auto w-full"
            role="img"
            aria-label={summary}
          >
            {/* gridlines at 0 / half / max */}
            {[0, 0.5, 1].map((f) => {
              const y = PAD.top + plotH * (1 - f);
              const value = Math.round(max * f);
              return (
                <g key={f}>
                  <line
                    x1={PAD.left}
                    x2={VIEW_W - PAD.right}
                    y1={y}
                    y2={y}
                    className="stroke-line"
                    strokeWidth={1}
                  />
                  <text
                    x={PAD.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-muted text-[11px]"
                  >
                    {value}
                  </text>
                </g>
              );
            })}

            {bars.map((bar, i) => (
              <g key={`${bar.day}-${i}`}>
                <rect
                  x={bar.x}
                  y={bar.y}
                  width={bar.width}
                  height={bar.height}
                  rx={Math.min(4, bar.width / 2)}
                  className="fill-primary"
                  opacity={bar.isPeak ? 1 : 0.55}
                >
                  <title>{`${bar.day}: ${bar.count}${unit}`}</title>
                </rect>
                {(showValues || bar.isPeak) && bar.count > 0 && (
                  <text
                    x={bar.x + bar.width / 2}
                    y={bar.y - 6}
                    textAnchor="middle"
                    className="fill-ink text-[11px] font-bold"
                  >
                    {bar.count}
                  </text>
                )}
                {labels.has(i) && (
                  <text
                    x={bar.x + bar.width / 2}
                    y={VIEW_H - 12}
                    textAnchor="middle"
                    className="fill-muted text-[11px]"
                  >
                    {shortDay(bar.day)}
                  </text>
                )}
              </g>
            ))}
          </svg>

          {/* Same numbers as a table for screen readers */}
          <table className="sr-only">
            <caption>{summary}</caption>
            <thead>
              <tr>
                <th scope="col">日付</th>
                <th scope="col">件数</th>
              </tr>
            </thead>
            <tbody>
              {bars.map((bar, i) => (
                <tr key={`${bar.day}-${i}`}>
                  <th scope="row">{bar.day}</th>
                  <td>
                    {bar.count}
                    {unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </figure>
  );
}
