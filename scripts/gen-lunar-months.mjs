// Generates lib/lunar-months.ts: the start date (JST) and number of every
// Japanese old-calendar (旧暦) month from late 2025 to early 2029.
// 六曜 (大安 etc.) is calculated from these dates in lib/calendar.ts.
//
// Run once (output is committed, so the website never does this math):
//   node scripts/gen-lunar-months.mjs
//
// Astronomy: new moons from Jean Meeus, "Astronomical Algorithms" ch. 49,
// sun longitude from ch. 25 (accuracy ~ a few minutes, enough for dates).

import { writeFileSync } from "node:fs";

const RAD = Math.PI / 180;
const sin = (deg) => Math.sin(deg * RAD);
const norm = (deg) => ((deg % 360) + 360) % 360;
const DELTA_T_DAYS = 70 / 86400; // TT - UT around 2026–2028 (~70 s)
const JST_DAYS = 9 / 24;

// --- New moon (JDE, Terrestrial Time) for lunation number k ---
function newMoonJDE(k) {
  const T = k / 1236.85;
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  let jde =
    2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = 2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3;
  const Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
  const F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
  const Om = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;

  jde +=
    -0.4072 * sin(Mp) +
    0.17241 * E * sin(M) +
    0.01608 * sin(2 * Mp) +
    0.01039 * sin(2 * F) +
    0.00739 * E * sin(Mp - M) -
    0.00514 * E * sin(Mp + M) +
    0.00208 * E * E * sin(2 * M) -
    0.00111 * sin(Mp - 2 * F) -
    0.00057 * sin(Mp + 2 * F) +
    0.00056 * E * sin(2 * Mp + M) -
    0.00042 * sin(3 * Mp) +
    0.00042 * E * sin(M + 2 * F) +
    0.00038 * E * sin(M - 2 * F) -
    0.00024 * E * sin(2 * Mp - M) -
    0.00017 * sin(Om) -
    0.00007 * sin(Mp + 2 * M) +
    0.00004 * sin(2 * Mp - 2 * F) +
    0.00004 * sin(3 * M) +
    0.00003 * sin(Mp + M - 2 * F) +
    0.00003 * sin(2 * Mp + 2 * F) -
    0.00003 * sin(Mp + M + 2 * F) +
    0.00003 * sin(Mp - M + 2 * F) -
    0.00002 * sin(Mp - M - 2 * F) -
    0.00002 * sin(3 * Mp + M) +
    0.00002 * sin(4 * Mp);

  const A = [
    [0.000325, 299.77 + 0.107408 * k - 0.009173 * T2],
    [0.000165, 251.88 + 0.016321 * k],
    [0.000164, 251.83 + 26.651886 * k],
    [0.000126, 349.42 + 36.412478 * k],
    [0.00011, 84.66 + 18.206239 * k],
    [0.000062, 141.74 + 53.303771 * k],
    [0.00006, 207.14 + 2.453732 * k],
    [0.000056, 154.84 + 7.30686 * k],
    [0.000047, 34.52 + 27.261239 * k],
    [0.000042, 207.19 + 0.121824 * k],
    [0.00004, 291.34 + 1.844379 * k],
    [0.000037, 161.72 + 24.198154 * k],
    [0.000035, 239.56 + 25.513099 * k],
    [0.000023, 331.55 + 3.592518 * k],
  ];
  for (const [c, a] of A) jde += c * sin(a);
  return jde;
}

// --- Apparent longitude of the sun (degrees) at JDE ---
function sunLongitude(jde) {
  const T = (jde - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) +
    (0.019993 - 0.000101 * T) * sin(2 * M) +
    0.000289 * sin(3 * M);
  const om = 125.04 - 1934.136 * T;
  return norm(L0 + C - 0.00569 - 0.00478 * sin(om));
}

// JDE when the sun reaches `target` longitude, starting near `guess`
function solarTermJDE(target, guess) {
  let jd = guess;
  for (let i = 0; i < 50; i++) {
    let diff = target - sunLongitude(jd);
    diff = ((diff + 540) % 360) - 180; // -180..180
    jd += (diff * 365.2422) / 360;
    if (Math.abs(diff) < 1e-7) break;
  }
  return jd;
}

// JDE (TT) -> JST calendar date "YYYY-MM-DD"
function jdeToJstDate(jde) {
  const jdJst = jde - DELTA_T_DAYS + JST_DAYS;
  const ms = (jdJst - 2440587.5) * 86400000; // Unix epoch
  return new Date(ms).toISOString().slice(0, 10);
}

const dateToJd = (s) => Date.parse(`${s}T00:00:00Z`) / 86400000 + 2440587.5;

// 1. New moon dates (JST) covering Oct 2025 – Mar 2029
const startK = Math.floor((2025.75 - 2000) * 12.3685);
const endK = Math.ceil((2029.25 - 2000) * 12.3685);
const moonStarts = [];
for (let k = startK; k <= endK; k++) moonStarts.push(jdeToJstDate(newMoonJDE(k)));

// 2. Principal solar terms (中気) dates (JST): every 30° of sun longitude
const firstJd = dateToJd(moonStarts[0]) - 40;
const lastJd = dateToJd(moonStarts.at(-1)) + 40;
const chuki = []; // { date, month }
for (let jd = firstJd; jd < lastJd; jd += 30.4) {
  const lon = Math.round(sunLongitude(jd) / 30) * 30;
  const exact = solarTermJDE(norm(lon), jd);
  const date = jdeToJstDate(exact);
  // 中気 at longitude L belongs to month ((L/30 + 2) mod 12), 0 -> 12
  const month = ((norm(lon) / 30 + 2) % 12) || 12;
  if (!chuki.some((c) => c.date === date)) chuki.push({ date, month });
}

// 3. Number each lunar month by the 中気 inside it; no 中気 = leap month (閏)
const months = [];
for (let i = 0; i < moonStarts.length - 1; i++) {
  const start = moonStarts[i];
  const next = moonStarts[i + 1];
  const inside = chuki.filter((c) => c.date >= start && c.date < next);
  if (inside.length > 1) throw new Error(`Two 中気 in month starting ${start}`);
  if (inside.length === 1) {
    months.push({ start, month: inside[0].month, leap: false });
  } else if (months.length > 0) {
    months.push({ start, month: months.at(-1).month, leap: true });
  }
}

// Keep months that touch 2026-01-01 .. 2028-12-31
const firstIdx = months.findIndex((m, i) => months[i + 1] && months[i + 1].start > "2026-01-01");
const kept = months.filter((m, i) => i >= firstIdx && m.start <= "2028-12-31");

const lines = kept.map(
  (m) => `  ["${m.start}", ${m.month}, ${m.leap}],`,
);
const out = `// GENERATED by scripts/gen-lunar-months.mjs — do not edit by hand.
// Japanese old-calendar (旧暦) months: [start date in JST, month number, is leap month]
// Covers ${kept[0].start} .. 2028-12-31.

export const LUNAR_MONTHS: ReadonlyArray<readonly [string, number, boolean]> = [
${lines.join("\n")}
];

export const LUNAR_DATA_END = "2028-12-31";
`;
writeFileSync(new URL("../lib/lunar-months.ts", import.meta.url), out);

// Print a summary for checking
for (const m of kept) console.log(m.start, `${m.leap ? "閏" : ""}${m.month}月`);
