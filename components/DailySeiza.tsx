"use client";

// 12星座・今日の恋愛運 (Phase D): today's ranking for the fortune day
// (04:00 JST). The server passes today's fortune day as initialDay, so
// the first HTML already carries today's 1位 and the full ranking
// (readable without JavaScript, citable by AI crawlers — audit Medium);
// the browser then re-checks the day on mount in case the page was
// cached across the 04:00 reset. Picking your sign only highlights it
// on this device — nothing is sent or saved.

import { useEffect, useMemo, useState } from "react";
import { SEIZA_DISCLAIMER, dailySeizaRanking } from "@/lib/daily-seiza";
import { STAR_SIGNS } from "@/lib/tanjoubi";
import { formatJaDate, fortuneDay } from "@/lib/time";

function Stars({ stars }: { stars: number }) {
  return (
    <span role="img" aria-label={`恋愛運の目安 星${stars}つ`} className="tracking-[0.15em] text-primary">
      {"★".repeat(stars)}
      <span className="text-line">{"★".repeat(5 - stars)}</span>
    </span>
  );
}

export default function DailySeiza({ initialDay }: { initialDay: string }) {
  const [today, setToday] = useState(initialDay);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    setToday(fortuneDay());
  }, []);

  const ranking = useMemo(() => (today ? dailySeizaRanking(today) : []), [today]);
  const mine = ranking.find((e) => e.sign.id === picked) ?? null;
  const top = ranking[0] ?? null;

  return (
    <section aria-labelledby="seiza-ranking" className="mx-auto flex w-full max-w-[960px] flex-col gap-5">
      <h2 id="seiza-ranking" className="text-center font-display text-xl font-extrabold">
        {today ? `${formatJaDate(today)}の恋愛運ランキング` : "今日の恋愛運ランキング"}
      </h2>

      {top && (
        <p className="mx-auto max-w-[640px] rounded-card border border-line bg-soft px-5 py-4 text-center leading-8">
          <time dateTime={today}>{formatJaDate(today)}</time>の恋愛運1位は
          <strong className="font-display text-lg font-extrabold text-primary-text">
            <span aria-hidden="true">{top.sign.symbol}</span> {top.sign.name}
          </strong>
          （{top.sign.dates}）です。「{top.headline}」ラッキーカラーは{top.luckyColor}です。
        </p>
      )}

      <div className="flex flex-col items-center gap-2">
        <p id="seiza-pick-label" className="text-sm font-bold">
          あなたの星座を選ぶと、今日の順位が分かります
        </p>
        <div role="group" aria-labelledby="seiza-pick-label" className="flex flex-wrap justify-center gap-2">
          {/* Zodiac order, not rank order, so people can find their own sign */}
          {STAR_SIGNS.map((sign) => (
            <button
              key={sign.id}
              type="button"
              aria-pressed={picked === sign.id}
              onClick={() => setPicked(picked === sign.id ? null : sign.id)}
              className={`tap min-h-11 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                picked === sign.id
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-surface text-ink hover:bg-soft"
              }`}
            >
              <span aria-hidden="true">{sign.symbol}</span> {sign.name}
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite">
        {mine ? (
          <div className="letter-paper mx-auto flex max-w-[640px] flex-col items-center gap-3 rounded-card-lg border border-line px-5 py-6 text-center">
            <p className="text-sm font-bold text-muted">
              {formatJaDate(today)}の{mine.sign.name}（{mine.sign.dates}）
            </p>
            <p className="font-display text-4xl font-extrabold text-primary-text">{mine.rank}位</p>
            <Stars stars={mine.stars} />
            <p className="font-display text-lg font-extrabold">{mine.headline}</p>
            <p className="text-left text-sm leading-7">{mine.text}</p>
            <p className="text-sm">
              <span className="font-bold text-primary-text">今日の小さな一歩：</span>
              {mine.luckyAction}
            </p>
            <p className="text-sm">
              <span className="font-bold text-primary-text">ラッキーカラー：</span>
              {mine.luckyColor}
            </p>
          </div>
        ) : (
          <p className="text-center text-sm text-muted">
            {today
              ? "星座を選ぶと、今日の恋愛運の読みものが表示されます。下の一覧で12星座すべての順位も見られます。"
              : "今日のランキングを読み込んでいます…"}
          </p>
        )}
      </div>

      {ranking.length > 0 && (
        <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {ranking.map((e) => (
            <li
              key={e.sign.id}
              className={`flex flex-col gap-2 rounded-card border p-4 ${
                picked === e.sign.id ? "border-primary bg-soft" : "border-line bg-surface"
              }`}
            >
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-display text-2xl font-extrabold text-primary-text">{e.rank}位</span>
                <span className="font-display text-lg font-extrabold">
                  <span aria-hidden="true">{e.sign.symbol}</span> {e.sign.name}
                </span>
                <Stars stars={e.stars} />
              </p>
              <p className="text-xs text-muted">{e.sign.dates}</p>
              <p className="font-bold">{e.headline}</p>
              <p className="text-sm leading-7">{e.text}</p>
              <p className="text-sm">
                <span className="font-bold text-primary-text">小さな一歩：</span>
                {e.luckyAction}
              </p>
              <p className="text-sm">
                <span className="font-bold text-primary-text">ラッキーカラー：</span>
                {e.luckyColor}
              </p>
            </li>
          ))}
        </ol>
      )}

      <p className="text-center text-xs leading-relaxed text-muted">
        ランキングは日本時間の朝4時に切りかわります。{SEIZA_DISCLAIMER}
      </p>
    </section>
  );
}
