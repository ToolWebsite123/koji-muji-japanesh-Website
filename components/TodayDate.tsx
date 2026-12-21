"use client";

// Date-dependent pieces of the prerendered home / calendar pages.
//
// The pages are static HTML (built once, edge-cached), so "today" must not
// be baked in at build time: a cached copy would keep showing the build
// day's date / 六曜 / next-大安 until the next deploy. Each piece below
// therefore renders a date-free placeholder on the server (and on the first
// client render, so hydration matches), then useEffect computes the real
// fortune day (04:00 JST reset, lib/time.ts) in the browser and fills it in.
// Search engines and no-JS visitors see the placeholder, never a stale date.

import { useEffect, useState, type ReactNode } from "react";
import { daysUntilTaian, getEventLabel, getRokuyo, getUpcomingTaian, shiftMonth } from "@/lib/calendar";
import { shinnenYear } from "@/lib/shinnen";
import { addDays, daysBetween, formatJaDate, fortuneDay } from "@/lib/time";
import ContentImage from "./ContentImage";

// null until mounted in the browser: the cached server HTML carries no date.
export function useFortuneDay(): string | null {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    setToday(fortuneDay());
  }, []);
  return today;
}

// "12月20日（日） 大安" (+ the special-day badge on /calendar)
export function TodayRokuyo({
  rokuyoClassName = "ml-2",
  showEvent = false,
}: {
  rokuyoClassName?: string;
  showEvent?: boolean;
}) {
  const today = useFortuneDay();
  if (today === null) {
    // Same line height / roughly the same width as "12月20日（日） 大安"
    return (
      <span aria-hidden="true" className="inline-block min-w-[9.5em]">
        {"\u00a0"}
      </span>
    );
  }
  const rokuyo = getRokuyo(today);
  const event = showEvent ? getEventLabel(today) : null;
  return (
    <>
      <time dateTime={today}>{formatJaDate(today)}</time>
      {rokuyo && <span className={rokuyoClassName}>{rokuyo}</span>}
      {event && (
        <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-on-gold">{event}</span>
      )}
    </>
  );
}

function taianCountdownLabel(today: string): string {
  const taianIn = daysUntilTaian(today);
  return taianIn === null
    ? "「次の大安まで あと◯日」"
    : taianIn === 0
      ? "「今日は大安です」"
      : `「次の大安まで あと${taianIn}日」`;
}

// The quoted countdown inside the /calendar intro sentence
export function TaianCountdownText() {
  const today = useFortuneDay();
  // Before mount: the generic quoted form, with no day count in it
  return <>{today === null ? "「次の大安まで あと◯日」" : taianCountdownLabel(today)}</>;
}

// The countdown box under the /calendar intro
export function TaianCountdownBox() {
  const today = useFortuneDay();
  const taianIn = today === null ? null : daysUntilTaian(today);
  return (
    <div className="rounded-card border border-line bg-soft px-6 py-3">
      <p className="text-xs text-muted-2">{taianIn === 0 ? "今日は吉日" : "次の大安まで"}</p>
      <p className="font-display text-xl font-extrabold text-primary-text">
        {taianIn === null ? "—" : taianIn === 0 ? "今日は大安です" : `あと${taianIn}日`}
      </p>
    </div>
  );
}

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

// All 大安 days in a "YYYY-MM" month, from the same rokuyo logic as the calendar
function taianInMonth(ym: string): string[] {
  const [y, m] = ym.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days: string[] = [];
  for (let d = 1; d <= lastDay; d++) {
    const date = `${ym}-${String(d).padStart(2, "0")}`;
    if (getRokuyo(date) === "大安") days.push(date);
  }
  return days;
}

function formatDayWithWeekday(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCDate()}日（${WEEKDAYS[d.getUTCDay()]}）`;
}

function formatMonthDay(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${m}月${d}日`;
}

// The date-dependent part of the /calendar body: the JSON-LD (its
// dateModified follows today, added only in the browser), the gap example
// and the 今月と来月の大安 table. Everything else in CalendarContent is
// static SEO body text. `initialJsonLd` carries no dateModified, so the
// cached server HTML contains no build-day date anywhere.
export function CalendarTaian({
  initialJsonLd,
}: {
  initialJsonLd: Record<string, unknown>;
}): ReactNode {
  const today = useFortuneDay();
  const months =
    today === null
      ? [
          { label: "—", days: [] as string[] },
          { label: "—", days: [] as string[] },
        ]
      : [today.slice(0, 7), shiftMonth(today.slice(0, 7), 1)].map((ym) => {
          const [y, m] = ym.split("-").map(Number);
          return { label: `${y}年${m}月`, days: taianInMonth(ym) };
        });
  // Live gap example: the next three 大安 days and the gaps between them
  const nextThree = today === null ? [] : getUpcomingTaian(addDays(today, 1), 3).map((t) => t.date);
  const gapExample =
    nextThree.length === 3
      ? `たとえば${formatMonthDay(nextThree[0])}の次の大安は、${daysBetween(nextThree[0], nextThree[1])}日後の${formatMonthDay(nextThree[1])}、そのあとは${daysBetween(nextThree[1], nextThree[2])}日後の${formatMonthDay(nextThree[2])}です。`
      : "";

  const jsonLd = JSON.parse(JSON.stringify(initialJsonLd)) as {
    "@graph": Record<string, unknown>[];
  };
  if (today !== null && jsonLd["@graph"]?.[0]) jsonLd["@graph"][0].dateModified = today;

  return (
    <>
      <script
        type="application/ld+json"
        // Static content from CalendarContent plus today's date (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <p>大安カレンダーから、これからの大安を日付の順にまとめました。一覧は毎日自動で更新されます。</p>
          <p>
            大安は、ほぼ6日おきに来ますが、旧暦の月が変わる日に順番がずれるため、間が短くなったり長くなったりします。{gapExample}
          </p>
        </div>
        <ContentImage
          src="/images/content/calendar.webp"
          alt="三日月と桜の下で、カレンダーの隣に座ることりのイラスト"
          caption="大安の日を、カレンダーで確かめる"
        />
      </div>
      <table className="content-table">
        <thead>
          <tr>
            <th scope="col">年月</th>
            <th scope="col">大安の日</th>
          </tr>
        </thead>
        <tbody>
          {months.map(({ label, days }, i) => (
            <tr key={`${label}-${i}`}>
              <th scope="row">{label}</th>
              <td data-label="大安の日">{days.length > 0 ? days.map(formatDayWithWeekday).join("、") : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

// The 新年恋みくじ year for the /shinnen header: build-year snapshot in the
// static HTML, corrected in the browser (December already draws next year).
export function CurrentShinnenYear({ initialYear }: { initialYear: number }) {
  const [year, setYear] = useState(initialYear);
  useEffect(() => {
    setYear(shinnenYear());
  }, []);
  return <>{year}</>;
}
