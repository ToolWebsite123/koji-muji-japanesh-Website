// Result extras section (Phase B): 縁地・禁忌・開運物・開運人・開運食 plus
// today's original poem. Pure presentation over lib/result-extras — the
// parent passes the fortune id and the JST date (YYYY-MM-DD), and the same
// pair always renders the same extras. Server-safe: no client state.

import { getResultExtras } from "@/lib/result-extras";

export default function ResultExtras({
  fortuneId,
  date,
  className,
}: {
  fortuneId: string;
  date: string; // JST calendar date, "YYYY-MM-DD"
  className?: string;
}) {
  const extras = getResultExtras(fortuneId, date);

  return (
    <section aria-labelledby="result-extras-title" className={className}>
      <h2 id="result-extras-title" className="font-display text-xl font-extrabold text-ink">
        今日のくわしい運勢
      </h2>
      <p className="mt-1 text-sm text-muted">縁地・禁忌・開運物・開運人・開運食と、今日の詩です。</p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {extras.items.map((item) => (
          <div key={item.key} className="rounded-card border border-line bg-surface p-4">
            <dt className="text-xs font-bold tracking-wide text-primary-text">{item.label}</dt>
            <dd className="mt-1 font-display text-lg font-bold text-ink">{item.value}</dd>
            <dd className="mt-1 text-sm leading-relaxed text-muted">{item.note}</dd>
          </div>
        ))}

        <div className="rounded-card border border-line bg-soft p-4 sm:col-span-2">
          <p className="text-xs font-bold tracking-wide text-primary-text">今日の詩</p>
          <p className="mt-1 font-display text-lg font-bold text-ink">「{extras.poem.title}」</p>
          <blockquote className="mt-2 space-y-1">
            {extras.poem.lines.map((line) => (
              <p key={line} className="font-display text-base leading-relaxed text-ink">
                {line}
              </p>
            ))}
          </blockquote>
        </div>
      </dl>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        ※ 楽しむための占いです。禁忌は「気をつけると楽になること」の目安で、守れなくても大丈夫。体調や気持ちを優先してね。
      </p>
    </section>
  );
}
