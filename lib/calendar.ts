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


// ---------------------------------------------------------------------------
// 一粒万倍日 and 天赦日, calculated (not a copied date list):
// - Day 干支 cycles every 60 days. Anchor: 2026-12-16 is 甲子 (index 0),
//   as published in 2026 天赦日 lists (冬・甲子). Branch = index % 12
//   (子=0 … 亥=11), stem = index % 10 (甲=0 … 癸=9).
// - 節月 starts on each 節入り day (the day itself is the new 節月):
//   小寒=丑月, 立春=寅月, 啓蟄=卯月, 清明=辰月, 立夏=巳月, 芒種=午月,
//   小暑=未月, 立秋=申月, 白露=酉月, 寒露=戌月, 立冬=亥月, 大雪=子月.
//   節入り dates: NAOJ 暦要項 for 2026 (令和8年) and 2027 (令和9年);
//   2028 暦要項 was not yet published when this was written, so its dates
//   are astronomical calculations cross-checked between two published
//   tables (JST) — recheck against the 令和10年 暦要項 when it appears.
// - 一粒万倍日: two day-branches per 節月 (ICHIRYU_BRANCHES below).
// - 天赦日: one 干支 per season — 春（寅卯辰月）戊寅, 夏（巳午未月）甲午,
//   秋（申酉戌月）戊申, 冬（亥子丑月）甲子.
// Verified 2026-12-21 against published lists: 2026 一粒万倍日 64 days and
// 天赦日 3/5・5/4・5/20・7/19・10/1・12/16; 2027 一粒万倍日 60 days and
// 天赦日 2/28・4/29・5/15・7/14・9/26・12/11 — all reproduced exactly
// (pinned in lib/calendar.test.ts).
const SETSU_STARTS: ReadonlyArray<readonly [string, number]> = [
  // [節入り date, 節月 branch] — 2026 (NAOJ 令和8年暦要項)
  ["2026-01-05", 1], ["2026-02-04", 2], ["2026-03-05", 3], ["2026-04-05", 4],
  ["2026-05-05", 5], ["2026-06-06", 6], ["2026-07-07", 7], ["2026-08-07", 8],
  ["2026-09-07", 9], ["2026-10-08", 10], ["2026-11-07", 11], ["2026-12-07", 0],
  // 2027 (NAOJ 令和9年暦要項)
  ["2027-01-05", 1], ["2027-02-04", 2], ["2027-03-06", 3], ["2027-04-05", 4],
  ["2027-05-06", 5], ["2027-06-06", 6], ["2027-07-07", 7], ["2027-08-08", 8],
  ["2027-09-08", 9], ["2027-10-08", 10], ["2027-11-08", 11], ["2027-12-07", 0],
  // 2028 (calculated; recheck vs 令和10年暦要項 — see note above)
  ["2028-01-06", 1], ["2028-02-04", 2], ["2028-03-05", 3], ["2028-04-04", 4],
  ["2028-05-05", 5], ["2028-06-05", 6], ["2028-07-06", 7], ["2028-08-07", 8],
  ["2028-09-07", 9], ["2028-10-08", 10], ["2028-11-07", 11], ["2028-12-06", 0],
];

// 一粒万倍日 day-branches by 節月 branch (子=0 … 亥=11)
const ICHIRYU_BRANCHES: Record<number, readonly [number, number]> = {
  2: [1, 6], // 寅月: 丑・午
  3: [9, 2], // 卯月: 酉・寅
  4: [0, 3], // 辰月: 子・卯
  5: [3, 4], // 巳月: 卯・辰
  6: [5, 6], // 午月: 巳・午
  7: [9, 6], // 未月: 酉・午
  8: [0, 7], // 申月: 子・未
  9: [3, 8], // 酉月: 卯・申
  10: [6, 9], // 戌月: 午・酉
  11: [9, 10], // 亥月: 酉・戌
  0: [11, 0], // 子月: 亥・子
  1: [3, 0], // 丑月: 卯・子
};

// 天赦日 干支 index (甲子=0) by season: 春 戊寅=14, 夏 甲午=30, 秋 戊申=44, 冬 甲子=0
const TENSHABI_INDEX = [14, 30, 44, 0] as const;

const KANSHI_ANCHOR = "2026-12-16"; // 甲子

function dayKanshiIndex(date: string): number {
  return ((daysBetween(KANSHI_ANCHOR, date) % 60) + 60) % 60;
}

// 節月 branch for a date, or null outside the 節入り table's coverage
// (2026-01-01 .. 2028-12-31; early January is still the previous 子月).
function setsuMonthBranch(date: string): number | null {
  if (date < "2026-01-01" || date > "2028-12-31") return null;
  let branch = 0; // 子月 (from the previous December's 大雪)
  for (const [start, b] of SETSU_STARTS) {
    if (start > date) break;
    branch = b;
  }
  return branch;
}

export function isIchiryuManbaibi(date: string): boolean {
  const month = setsuMonthBranch(date);
  if (month === null) return false;
  return ICHIRYU_BRANCHES[month].includes(dayKanshiIndex(date) % 12);
}

export function isTenshabi(date: string): boolean {
  const month = setsuMonthBranch(date);
  if (month === null) return false;
  // Season from 節月: 寅卯辰=春, 巳午未=夏, 申酉戌=秋, 亥子丑=冬
  const season = Math.floor(((month + 10) % 12) / 3);
  return dayKanshiIndex(date) === TENSHABI_INDEX[season];
}

export type CalendarCell = {
  date: string;
  dayNumber: number;
  inMonth: boolean;
  weekday: number; // 0 = Sunday .. 6 = Saturday
  rokuyo: Rokuyo | null;
  isTaian: boolean;
  eventLabel: string | null;
  ichiryuManbaibi: boolean;
  tenshabi: boolean;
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
      ichiryuManbaibi: isIchiryuManbaibi(date),
      tenshabi: isTenshabi(date),
    });
  }
  return cells;
}
