"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import {
  type Diary,
  loadDiary,
  monthCells,
  monthEntries,
  moodCounts,
  MOODS,
  removeEntry,
  saveDiary,
  shiftMonth,
} from "@/lib/diary";
import { formatJaDate, fortuneDay } from "@/lib/time";

const MOOD_STYLE = {
  good: "bg-primary text-white",
  calm: "bg-gold text-on-gold",
  down: "bg-muted-2 text-bg",
} as const;

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

export default function DiaryView() {
  const [diary, setDiary] = useState<Diary | null>(null);
  const [month, setMonth] = useState(() => fortuneDay().slice(0, 7));

  useEffect(() => setDiary(loadDiary()), []);

  if (!diary) return <p className="py-10 text-center text-sm text-muted">読み込み中…</p>;

  const entries = monthEntries(diary, month);
  const counts = moodCounts(entries);
  const max = Math.max(1, ...Object.values(counts));
  const [y, m] = month.split("-").map(Number);
  const isCurrent = month >= fortuneDay().slice(0, 7);

  function remove(day: string) {
    if (!diary || !confirm(`${formatJaDate(day)}の日記を消しますか？`)) return;
    const next = removeEntry(diary, day);
    saveDiary(next);
    setDiary(next);
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, -1))}
          className="tap flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface hover:bg-soft"
          aria-label="前の月"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-bold" aria-live="polite">
          {y}年{m}月
        </h2>
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={isCurrent}
          className="tap flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface hover:bg-soft disabled:opacity-40"
          aria-label="次の月"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>

      <section aria-labelledby="mood-graph" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
        <h3 id="mood-graph" className="text-center font-bold">
          今月の気持ち
        </h3>
        <dl className="flex flex-col gap-2">
          {MOODS.map((md) => (
            <div key={md.id} className="flex items-center gap-3">
              <dt className="w-20 shrink-0 text-sm">
                <span aria-hidden="true">{md.mark} </span>
                {md.label}
              </dt>
              <dd className="flex flex-1 items-center gap-2">
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-soft">
                  <span
                    className={`block h-full rounded-full ${MOOD_STYLE[md.id].split(" ")[0]}`}
                    style={{ width: `${(counts[md.id] / max) * 100}%` }}
                  />
                </span>
                <span className="w-8 text-right text-sm font-bold">{counts[md.id]}日</span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mx-auto grid w-full max-w-[320px] grid-cols-7 gap-1 text-center text-xs" aria-hidden="true">
          {WEEK.map((w) => (
            <span key={w} className="text-muted">
              {w}
            </span>
          ))}
          {monthCells(month).map((day, i) => {
            const e = day ? diary[day] : undefined;
            const mood = e ? MOODS.find((x) => x.id === e.mood) : undefined;
            return (
              <span
                key={day ?? `empty-${i}`}
                className={`flex aspect-square items-center justify-center rounded-full ${
                  e ? MOOD_STYLE[e.mood] : day ? "text-muted" : ""
                }`}
              >
                {mood ? mood.mark : day ? Number(day.slice(8)) : ""}
              </span>
            );
          })}
        </div>
      </section>

      {entries.length === 0 ? (
        <p className="rounded-card border border-line bg-surface px-4 py-8 text-center text-sm text-muted">
          この月の日記はまだありません。
          <br />
          恋みくじの結果ページから、その日の気持ちを残せます。
        </p>
      ) : (
        <ol className="flex flex-col gap-3" aria-label="この月の日記">
          {entries
            .toReversed()
            .map(([day, e]) => {
              const md = MOODS.find((x) => x.id === e.mood)!;
              return (
                <li key={day} className="letter-paper relative flex flex-col gap-2 rounded-card-sm border border-line p-4 shadow-sm" style={{ borderTop: "4px solid #E98AA6" }}>
                  {/* A short letter to myself */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display font-bold">
                      <span className="mr-1 text-sm text-muted-2">To.</span>わたし
                    </p>
                    <span className={`rounded-full px-2.5 text-xs font-bold ${MOOD_STYLE[e.mood]}`}>
                      {md.mark} {md.label}
                    </span>
                  </div>
                  {e.note && <p className="break-words text-[1.05rem] leading-[2.35rem]">{e.note}</p>}
                  <p className="text-right text-sm text-muted-2">
                    <time dateTime={day}>{formatJaDate(day)}</time>のわたしより
                  </p>
                  <div className="flex gap-4 text-sm">
                    <Link href={`/result/${e.slug}`} prefetch={false} className="tap inline-flex items-center font-bold text-primary-text underline">
                      その日の恋みくじ
                    </Link>
                    <button type="button" onClick={() => remove(day)} className="tap inline-flex items-center justify-center text-muted underline">
                      消す
                    </button>
                  </div>
                </li>
              );
            })}
        </ol>
      )}
    </>
  );
}
