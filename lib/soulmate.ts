// ソウルメイト診断: two nicknames + birthdays (month/day only) → a playful score and message.
// For fun only. Runs on the device; the inputs are kept only in this browser if the user wants.
// Same inputs give the same result, in either order.

import { NICKNAME_MAX } from "./profile";

export type Birthday = { month: number; day: number };
export type Element = "fire" | "earth" | "air" | "water";

export const SOULMATE_STORE = "koikoto:soulmate:v1";
export const SOULMATE_NAME_MAX = NICKNAME_MAX; // 16, same as everywhere (item 21)

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isValidBirthday(b: Birthday): boolean {
  return Number.isInteger(b.month) && Number.isInteger(b.day) && b.month >= 1 && b.month <= 12 && b.day >= 1 && b.day <= DAYS_IN_MONTH[b.month - 1];
}

// Western zodiac sign (start month/day) → element
const SIGNS: { name: string; from: [number, number]; element: Element }[] = [
  { name: "やぎ座", from: [12, 22], element: "earth" },
  { name: "みずがめ座", from: [1, 20], element: "air" },
  { name: "うお座", from: [2, 19], element: "water" },
  { name: "おひつじ座", from: [3, 21], element: "fire" },
  { name: "おうし座", from: [4, 20], element: "earth" },
  { name: "ふたご座", from: [5, 21], element: "air" },
  { name: "かに座", from: [6, 22], element: "water" },
  { name: "しし座", from: [7, 23], element: "fire" },
  { name: "おとめ座", from: [8, 23], element: "earth" },
  { name: "てんびん座", from: [9, 23], element: "air" },
  { name: "さそり座", from: [10, 24], element: "water" },
  { name: "いて座", from: [11, 23], element: "fire" },
];

export function signOf(b: Birthday): { name: string; element: Element } {
  const v = b.month * 100 + b.day;
  // From the latest start that is <= the date; before 1/20 it is still やぎ座
  let found = SIGNS[0];
  for (const s of SIGNS.slice(1)) if (v >= s.from[0] * 100 + s.from[1]) found = s;
  if (v >= 1222) found = SIGNS[0];
  return { name: found.name, element: found.element };
}

export const ELEMENT_LABEL: Record<Element, string> = { fire: "火", earth: "地", air: "風", water: "水" };

// Base by element pair (order-free key). Every pair stays friendly.
const PAIR_BASE: Record<string, number> = {
  "fire-fire": 84, "earth-earth": 86, "air-air": 84, "water-water": 88,
  "air-fire": 90, "earth-water": 90,
  "earth-fire": 74, "fire-water": 72, "air-earth": 73, "air-water": 76,
};

const PAIR_TEXT: Record<string, string> = {
  "fire-fire": "どちらも情熱的なふたり。一緒にいると、毎日がにぎやかになります。",
  "earth-earth": "落ち着いたペースが似ているふたり。ゆっくり信頼を育てられます。",
  "air-air": "話がどんどん広がるふたり。おしゃべりの時間が宝物になります。",
  "water-water": "気持ちを感じとるのが得意なふたり。言葉がなくても伝わる瞬間があります。",
  "air-fire": "風が火を大きくするように、おたがいを元気にできるふたりです。",
  "earth-water": "水が大地をうるおすように、そばにいるだけで安心できるふたりです。",
  "earth-fire": "行動派と慎重派。ちがいを楽しめば、ちょうどいいバランスになります。",
  "fire-water": "まっすぐさとやさしさ。ちがうからこそ、学び合えるふたりです。",
  "air-earth": "自由な発想と、しっかりした足元。おたがいの得意を合わせるとうまくいきます。",
  "air-water": "軽やかさと、思いやり。ゆっくり話すほど、心の距離が近づきます。",
};

const BANDS: { min: number; title: string; message: string }[] = [
  { min: 95, title: "運命級のふたり", message: "まるで前から知っていたみたいに、自然と笑い合えるふたり。今の気持ちを大切にね。" },
  { min: 88, title: "ひかれ合うふたり", message: "一緒にいるほど、おたがいのいいところが見えてくるふたり。小さな約束を重ねてみて。" },
  { min: 80, title: "あたたかいふたり", message: "ほっとできる空気をつくれるふたり。ありがとうを言葉にすると、もっと近づきます。" },
  { min: 70, title: "育てていくふたり", message: "ちがいがあるからこそ、話すほど仲よくなれるふたり。相手の好きなものを聞いてみて。" },
  { min: 0, title: "これから始まるふたり", message: "まだ知らないことがたくさんあるふたり。だからこそ、これからの毎日が楽しみです。" },
];

// Exported for the /soulmate page body so its tables cannot drift from the tool
export const SOULMATE_BANDS = BANDS;
export const SOULMATE_PAIRS: { elements: [Element, Element]; text: string }[] = (
  [
    ["fire", "fire"],
    ["earth", "earth"],
    ["air", "air"],
    ["water", "water"],
    ["air", "fire"],
    ["earth", "water"],
    ["earth", "fire"],
    ["fire", "water"],
    ["air", "earth"],
    ["air", "water"],
  ] as [Element, Element][]
).map((elements) => ({ elements, text: PAIR_TEXT[[...elements].sort().join("-")] }));

// Small stable hash of text (FNV-1a)
function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type SoulmatePerson = { name: string; birthday: Birthday };
export type SoulmateResult = { score: number; title: string; message: string; pair: string; signs: [string, string]; elements: [Element, Element] };

export function soulmateOf(a: SoulmatePerson, b: SoulmatePerson): SoulmateResult {
  const sa = signOf(a.birthday);
  const sb = signOf(b.birthday);
  const key = [sa.element, sb.element].sort().join("-");
  // Order-free mix of names and birthdays: −6 … +7
  const ids = [`${a.name.trim()}|${a.birthday.month}/${a.birthday.day}`, `${b.name.trim()}|${b.birthday.month}/${b.birthday.day}`].sort();
  const mix = (hash(ids.join("♡")) % 14) - 6;
  const sameMonth = a.birthday.month === b.birthday.month ? 3 : 0;
  const score = Math.max(60, Math.min(99, PAIR_BASE[key] + mix + sameMonth));
  const band = BANDS.find((x) => score >= x.min)!;
  return { score, title: band.title, message: band.message, pair: PAIR_TEXT[key], signs: [sa.name, sb.name], elements: [sa.element, sb.element] };
}
