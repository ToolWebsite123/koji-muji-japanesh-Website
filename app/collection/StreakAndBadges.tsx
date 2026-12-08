import { BADGES, earnedBadges, freezeAvailable, streakInfo } from "@/lib/streak";
import type { Progress } from "@/lib/progress";

// Streak card (G5). Rendered inside CollectionGrid once progress is loaded.
export function StreakCard({ progress, today }: { progress: Progress; today: string }) {
  const s = streakInfo(progress, today);
  const ticket = freezeAvailable(progress, today);
  return (
    <section aria-labelledby="streak-title" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
      <h2 id="streak-title" className="text-center font-bold">
        つづけてひいた日数
      </h2>
      <dl className="grid grid-cols-2 gap-2 text-center">
        <div className="flex flex-col gap-1 rounded-card-sm bg-soft py-3">
          <dt className="text-xs text-muted">いま</dt>
          <dd>
            <span className="font-display text-3xl font-bold text-primary-text">{s.current}</span>
            <span className="text-sm text-muted">日</span>
          </dd>
        </div>
        <div className="flex flex-col gap-1 rounded-card-sm bg-soft py-3">
          <dt className="text-xs text-muted">これまでの最高</dt>
          <dd>
            <span className="font-display text-3xl font-bold">{s.best}</span>
            <span className="text-sm text-muted">日</span>
          </dd>
        </div>
      </dl>
      <p className="text-center text-xs text-muted">
        {s.current > 0 && !s.drewToday ? "今日ひくと記録がつづきます。" : null}
        お休みチケット（1日休んでも記録がつながる）：今月{ticket ? "あと1枚" : "は使用済み"}
      </p>
    </section>
  );
}

export function BadgeList({ progress, today }: { progress: Progress; today: string }) {
  const earned = earnedBadges(progress, today);
  return (
    <section id="badges" aria-labelledby="badges-title" className="flex scroll-mt-20 flex-col gap-3">
      <h2 id="badges-title" className="text-center font-bold">
        バッジ <span className="text-sm font-normal text-muted">{earned.size} / {BADGES.length}</span>
      </h2>
      <ul className="grid grid-cols-3 gap-2">
        {BADGES.map((b) => {
          const got = earned.has(b.id);
          return (
            <li
              key={b.id}
              className={`flex flex-col items-center gap-1.5 rounded-card border p-2 text-center ${
                got ? "border-gold bg-surface" : "border-dashed border-line bg-soft/50 text-muted"
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-lg font-bold ${
                  got ? "bg-gold text-on-gold" : "bg-soft text-muted"
                }`}
              >
                {got ? b.name.slice(0, 1) : "？"}
              </span>
              <span className="text-[11px] font-bold leading-tight">{b.name}</span>
              <span className="text-[10px] leading-tight text-muted">{got ? "獲得済み" : b.hint}</span>
              <span className="sr-only">{got ? "（獲得済み）" : "（まだ）"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
