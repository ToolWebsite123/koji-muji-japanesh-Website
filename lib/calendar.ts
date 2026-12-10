// 六曜 (rokuyō): 大安, 赤口, 先勝, 友引, 先負, 仏滅.
// Rule: (old-calendar month + old-calendar day) % 6 picks the name.
// Old-calendar month start dates come from lib/lunar-months.ts (pre-computed).

import { LUNAR_DATA_END, LUNAR_MONTHS } from "./lunar-months";
import { addDays, daysBetween } from "./time";

export const ROKUYO = ["大安", "赤口", "先勝", "友引", "先負", "仏滅"] as const;
export type Rokuyo = (typeof ROKUYO)[number];

export const CALENDAR_MIN_MONTH = "2026-01";
export const CALENDAR_MAX_MONTH = "2028-12";

// Special love-omikuji event days ("MM-DD"). 大大吉 can appear on 大安 or these days.
export const EVENT_LABELS: Record<string, string> = {
  "01-01": "元日",
  "02-14": "バレンタインデー",
  "03-14": "ホワイトデー",
  "07-07": "七夕",
  "12-24": "クリスマスイブ",
  "12-25": "クリスマス",
};

export const EVENT_DAYS = Object.keys(EVENT_LABELS);

export const ROKUYO_GUIDE: Record<Rokuyo, { reading: string; summary: string; loveHint: string }> = {
  大安: {
    reading: "たいあん",
    summary: "一日を通して良い日とされ、新しいことを始めるのにも向いています。",
    loveHint: "大吉がぐっと出やすく、大大吉に出会えるチャンスもある日です。",
  },
  友引: {
    reading: "ともびき",
    summary: "朝と夕方以降が吉、昼ごろは少し控えめがよい日とされています。",
    loveHint: "友だちから恋に近づくやりとりや、約束の連絡に向いています。",
  },
  先勝: {
    reading: "せんしょう",
    summary: "午前中が吉とされ、迷ったら早めに動くと流れがつかみやすい日です。",
    loveHint: "おはようの一言や、午前中のメッセージがおすすめです。",
  },
  先負: {
    reading: "せんぶ",
    summary: "午後から運気が上向きやすいとされ、午前は落ち着いて過ごすのが安心です。",
    loveHint: "焦って返事を急がず、夕方以降にゆっくりやりとりしてみましょう。",
  },
  赤口: {
    reading: "しゃっこう",
    summary: "昼の11時〜13時ごろが吉、朝夕は言葉や予定に少し気をつけたい日です。",
    loveHint: "ランチタイムの連絡や、ひと呼吸おいたやさしい返事を意識して。",
  },
  仏滅: {
    reading: "ぶつめつ",
    summary: "いったん立ち止まって心を整える日。休息や仕切り直しにも向いています。",
    loveHint: "無理に動かず、自分の気持ちを整理して次の機会に備える日です。",
  },
};

export function getEventLabel(date: string): string | null {
  return EVENT_LABELS[date.slice(5)] ?? null;
}

// 六曜 of a "YYYY-MM-DD" JST date, or null if outside the data range
export function getRokuyo(date: string): Rokuyo | null {
  if (date > LUNAR_DATA_END || date < LUNAR_MONTHS[0][0]) return null;

  // Find the last month that started on or before this date
  let current = LUNAR_MONTHS[0];
  for (const m of LUNAR_MONTHS) {
    if (m[0] > date) break;
    current = m;
  }
  const [start, month] = current;
  const day = daysBetween(start, date) + 1;
  return ROKUYO[(month + day) % 6];
}

export function isTaian(date: string): boolean {
  return getRokuyo(date) === "大安";
}

// Days until the next 大安 (0 = today is 大安), or null if unknown
export function daysUntilTaian(date: string): number | null {
  // 大安 comes at least every ~8 days, even across month changes
  for (let i = 0; i <= 12; i++) {
    const r = getRokuyo(addDays(date, i));
    if (r === null) return null;
    if (r === "大安") return i;
  }
  return null;
}

export type UpcomingTaian = {
  date: string;
  daysAhead: number;
  eventLabel: string | null;
};

// Next `count` 大安 days starting from `fromDate` (inclusive)
export function getUpcomingTaian(fromDate: string, count = 5): UpcomingTaian[] {
  const list: UpcomingTaian[] = [];
  for (let i = 0; i <= 60 && list.length < count; i++) {
    const date = addDays(fromDate, i);
    const rokuyo = getRokuyo(date);
    if (rokuyo === null) break;
    if (rokuyo === "大安") {
      list.push({ date, daysAhead: i, eventLabel: getEventLabel(date) });
    }
  }
  return list;
}

export type CalendarCell = {
  date: string;
  dayNumber: number;
  inMonth: boolean;
  weekday: number; // 0 = Sunday .. 6 = Saturday
  rokuyo: Rokuyo | null;
  isTaian: boolean;
  eventLabel: string | null;
};

// Shifts "YYYY-MM" by `delta` months (used by month prev/next controls)
export function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function clampCalendarMonth(ym: string): string {
  if (ym < CALENDAR_MIN_MONTH) return CALENDAR_MIN_MONTH;
  if (ym > CALENDAR_MAX_MONTH) return CALENDAR_MAX_MONTH;
  return ym;
}

// Returns cells for a 7-column Sunday-first grid covering the full month "YYYY-MM"
export function getMonthGrid(ym: string): CalendarCell[] {
  const [y, m] = ym.split("-").map(Number);
  const firstDay = new Date(Date.UTC(y, m - 1, 1));
  const lastDay = new Date(Date.UTC(y, m, 0));
  const startOffset = firstDay.getUTCDay();
  const totalDays = lastDay.getUTCDate();
  const totalCells = Math.ceil((startOffset + totalDays) / 7) * 7;
  const firstStr = `${ym}-01`;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const offset = i - startOffset;
    const date = addDays(firstStr, offset);
    const d = new Date(`${date}T00:00:00Z`);
    const rokuyo = getRokuyo(date);
    cells.push({
      date,
      dayNumber: d.getUTCDate(),
      inMonth: date.slice(0, 7) === ym,
      weekday: d.getUTCDay(),
      rokuyo,
      isTaian: rokuyo === "大安",
      eventLabel: getEventLabel(date),
    });
  }
  return cells;
}
