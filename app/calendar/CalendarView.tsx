"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import {
  CALENDAR_MAX_MONTH,
  CALENDAR_MIN_MONTH,
  clampCalendarMonth,
  getEventLabel,
  getMonthGrid,
  getRokuyo,
  isIchiryuManbaibi,
  isTenshabi,
  ROKUYO_GUIDE,
  shiftMonth,
} from "@/lib/calendar";
import { formatJaDate, fortuneDay } from "@/lib/time";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function formatMonthHeading(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${y}年${m}月`;
}

export default function CalendarView() {
  // No date in the cached server HTML: the grid (current month, today
  // marker, selected day) is rendered only after mount, from the real
  // fortune day in the browser. Before that a same-height placeholder
  // holds the space, so a cached page never shows a stale month/today.
  const [today, setToday] = useState<string | null>(null);
  const [month, setMonth] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const actual = fortuneDay();
    setToday(actual);
    setMonth(clampCalendarMonth(actual.slice(0, 7)));
    setSelected(actual);
  }, []);

  const cells = useMemo(() => (month === null ? [] : getMonthGrid(month)), [month]);

  if (today === null || month === null || selected === null) {
    return (
      <section aria-labelledby="calendar-heading" aria-busy="true" className="flex flex-col gap-4">
        <div className="min-h-[560px] rounded-card-lg border border-line bg-surface p-2 sm:p-4">
          <h2 id="calendar-heading" className="sr-only">
            六曜カレンダー
          </h2>
        </div>
      </section>
    );
  }
  const initialMonth = clampCalendarMonth(today.slice(0, 7));

  const prevDisabled = month <= CALENDAR_MIN_MONTH;
  const nextDisabled = month >= CALENDAR_MAX_MONTH;
  const isCurrentMonth = month === initialMonth;

  const selectedRokuyo = getRokuyo(selected);
  const selectedEvent = getEventLabel(selected);
  const selectedIchiryu = isIchiryuManbaibi(selected);
  const selectedTensha = isTenshabi(selected);
  const selectedGuide = selectedRokuyo ? ROKUYO_GUIDE[selectedRokuyo] : null;

  function moveMonth(delta: number) {
    // Only the month changes. The selected day stays where the user put it,
    // so the 1st is never highlighted by surprise.
    setMonth((m) => (m === null ? m : clampCalendarMonth(shiftMonth(m, delta))));
  }

  return (
    <section aria-labelledby="calendar-heading" className="flex flex-col gap-4">
      <div className="rounded-card-lg border border-line bg-surface p-2 sm:p-4">
        {/* Month navigation */}
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            disabled={prevDisabled}
            aria-label="前の月"
            className="tap flex items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center">
            <h2 id="calendar-heading" className="font-display text-lg font-extrabold">
              {formatMonthHeading(month)}
            </h2>
            {!isCurrentMonth && (
              <button
                type="button"
                onClick={() => {
                  setMonth(initialMonth);
                  setSelected(today);
                }}
                className="text-xs font-bold text-primary-text underline underline-offset-4"
              >
                今月に戻る
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => moveMonth(1)}
            disabled={nextDisabled}
            aria-label="次の月"
            className="tap flex items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Weekday header */}
        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-bold" aria-hidden="true">
          {WEEKDAYS.map((w, idx) => (
            <div
              key={w}
              className={`py-1 ${
                idx === 0 ? "text-primary-text" : idx === 6 ? "text-muted-2" : "text-muted"
              }`}
            >
              {w}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-1" role="group" aria-label={`${formatMonthHeading(month)}の六曜カレンダー`}>
          {cells.map((cell) => {
            // Days of the next/previous month: empty spacer (nothing to read or press)
            if (!cell.inMonth) {
              return <div key={cell.date} aria-hidden="true" className="min-h-[52px]" />;
            }

            const isToday = cell.date === today;
            const isSelected = cell.date === selected;

            let tone = "border-line bg-surface text-ink hover:bg-soft/70";
            if (isSelected) {
              tone = "border-dark-card bg-dark-card text-white";
            } else if (cell.isTaian) {
              tone = "border-primary/40 bg-soft text-primary-text hover:bg-soft";
            }

            const dayColor = isSelected
              ? "text-white"
              : cell.isTaian || cell.weekday === 0
                ? "text-primary-text"
                : cell.weekday === 6
                  ? "text-muted-2"
                  : "text-ink";

            const rokuyoColor = isSelected
              ? "text-white/90"
              : cell.isTaian
                ? "font-bold text-primary-text"
                : "text-muted";

            const labelParts = [
              formatJaDate(cell.date),
              cell.rokuyo ?? "",
              isToday ? "今日" : "",
              cell.eventLabel ?? "",
              cell.tenshabi ? "天赦日" : "",
              cell.ichiryuManbaibi ? "一粒万倍日" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={cell.date}
                type="button"
                onClick={() => setSelected(cell.date)}
                aria-label={labelParts}
                aria-pressed={isSelected}
                className={`relative flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-card-sm border px-0.5 py-1.5 transition-colors ${tone} ${
                  isToday && !isSelected ? "ring-2 ring-primary ring-inset" : ""
                }`}
              >
                {cell.eventLabel && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1 top-1 h-2 w-2 rounded-full bg-gold"
                  />
                )}
                <span className={`text-sm font-bold leading-none ${dayColor}`}>{cell.dayNumber}</span>
                <span className={`text-[10px] leading-tight ${rokuyoColor}`}>{cell.rokuyo ?? "—"}</span>
                {(cell.tenshabi || cell.ichiryuManbaibi) && (
                  <span
                    aria-hidden="true"
                    className={`text-[9px] font-bold leading-tight ${isSelected ? "text-white" : "text-primary-text"}`}
                  >
                    {cell.tenshabi ? "天赦日" : "一粒万倍"}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-line pt-3 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded border border-primary/40 bg-soft" aria-hidden="true" />
            大安（大吉UP）
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded border-2 border-primary bg-surface" aria-hidden="true" />
            今日
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-gold" aria-hidden="true" />
            特別な日
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-primary-text" aria-hidden="true">一粒万倍</span>
            一粒万倍日
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-primary-text" aria-hidden="true">天赦日</span>
            天赦日
          </span>
        </div>
      </div>

      {/* Selected day details */}
      <article
        aria-live="polite"
        className="flex flex-col gap-2 rounded-card border border-line bg-soft p-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-base font-extrabold text-ink">{formatJaDate(selected)}</p>
          {selected === today && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-white">今日</span>
          )}
          {selectedRokuyo && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                selectedRokuyo === "大安"
                  ? "bg-primary-dark text-white"
                  : "border border-line bg-surface text-ink"
              }`}
            >
              {selectedRokuyo}
            </span>
          )}
          {selectedEvent && (
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-on-gold">
              {selectedEvent}
            </span>
          )}
          {selectedTensha && (
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-on-gold">天赦日</span>
          )}
          {selectedIchiryu && (
            <span className="rounded-full border border-gold bg-surface px-2.5 py-0.5 text-xs font-bold text-primary-text">
              一粒万倍日
            </span>
          )}
        </div>

        {selectedGuide ? (
          <>
            <p className="text-sm text-ink">{selectedGuide.summary}</p>
            <p className="text-sm font-medium text-primary-text">{selectedGuide.loveHint}</p>
            {selectedTensha && (
              <p className="text-xs text-muted-2">天赦日：天がすべてを赦すとされる、暦の上で最上の吉日です。</p>
            )}
            {selectedIchiryu && (
              <p className="text-xs text-muted-2">
                一粒万倍日：一粒の籾が万倍にも実るように、始めたことが大きく育つとされる吉日です。
              </p>
            )}
            {selectedEvent && selectedRokuyo !== "大安" && (
              <p className="text-xs text-muted-2">
                ※ {selectedEvent}は特別な日のため、めったに出ない「大大吉」のチャンスがある日です。
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">この日の六曜データはありません。</p>
        )}
      </article>
    </section>
  );
}

