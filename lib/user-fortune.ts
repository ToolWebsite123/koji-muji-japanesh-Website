// みんなの恋ことば: user-submitted fortune messages (Group D item 4,
// owner-approved Phase 7 build). Pure rules shared by the form (browser)
// and the API (server repeats everything), like lib/ugc-check.ts.
//
// Owner spec: nickname max 16 graphemes (lib/profile.ts), one of the 7
// result levels, a message of up to 3 lines and 60 graphemes IN TOTAL
// (not 60 per line), the love situations it suits, and who it suits by
// gender. Plain text only: URLs / contact info are rejected by
// checkUgcText, and nothing is public before owner approval in /admin.

import { isKikkyo, KIKKYO_LABEL, type Kikkyo } from "./kikkyo";
import { normalizeForCheck } from "./ng-words";
import { LOVE_STATUSES, charCount } from "./profile";

export const USER_FORTUNE_MIN = 5;
export const USER_FORTUNE_MAX = 60; // graphemes, total across all lines
export const USER_FORTUNE_MAX_LINES = 3;
export const USER_FORTUNE_MAX_SITUATIONS = 4;
export const USER_FORTUNES_PER_DAY = 3;
export const USER_FORTUNE_PENDING_PER_DEVICE = 5;
export const USER_FORTUNE_PENDING_GLOBAL = 200;

export type UserFortuneLevel = Kikkyo;
export { KIKKYO_LABEL as USER_FORTUNE_LEVEL_LABEL };
export const isUserFortuneLevel = isKikkyo;

// Love situations it suits: the real statuses (not ひみつ). Empty = every
// situation, same convention as the bundled fortunes' tags.
export const USER_FORTUNE_SITUATIONS = LOVE_STATUSES.filter((s) => s.id !== "secret");
const SITUATION_LABEL = new Map<string, string>(USER_FORTUNE_SITUATIONS.map((s) => [s.id, s.label]));

export function isUserFortuneSituation(v: unknown): v is string {
  return typeof v === "string" && SITUATION_LABEL.has(v);
}
export function userFortuneSituationLabel(id: string): string {
  return SITUATION_LABEL.get(id) ?? id;
}

// Who it suits. "everyone" is the default and the honest label for most
// messages; female/male/other are the poster's own choice, never a rule
// about who may read it.
export const USER_FORTUNE_GENDER_SUITS = [
  { id: "everyone", label: "性別を問わず・みんなへ" },
  { id: "female", label: "女性向け" },
  { id: "male", label: "男性向け" },
  { id: "other", label: "その他・決めない人向け" },
] as const;
export type UserFortuneGenderSuit = (typeof USER_FORTUNE_GENDER_SUITS)[number]["id"];

export function isUserFortuneGenderSuit(v: unknown): v is UserFortuneGenderSuit {
  return USER_FORTUNE_GENDER_SUITS.some((g) => g.id === v);
}
export function userFortuneGenderSuitLabel(id: string): string {
  return USER_FORTUNE_GENDER_SUITS.find((g) => g.id === id)?.label ?? "性別を問わず・みんなへ";
}

export type UserFortuneBodyError = "too_short" | "too_long" | "too_many_lines" | "bad_shape";

// Normalise line breaks and trim each line; blank lines are dropped, so
// what is stored is 1-3 non-empty lines.
export function normalizeUserFortuneBody(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}

// null = OK. Length counts graphemes of the whole message (line breaks
// do not count), 60 total. One repeated character / mostly symbols is
// spam shape, not a message.
export function checkUserFortuneBody(raw: string): UserFortuneBodyError | null {
  // Control characters other than line breaks / tab
  if ([...raw].some((c) => { const cp = c.codePointAt(0) ?? 0; return (cp < 0x20 && c !== "\n" && c !== "\r" && c !== "\t") || cp === 0x7f; })) return "bad_shape";
  const body = normalizeUserFortuneBody(raw);
  const lines = body === "" ? [] : body.split("\n");
  if (lines.length > USER_FORTUNE_MAX_LINES) return "too_many_lines";
  const n = charCount(body.replace(/\n/g, ""));
  if (n < USER_FORTUNE_MIN) return "too_short";
  if (n > USER_FORTUNE_MAX) return "too_long";
  const compact = body.replace(/[\s\p{P}\p{S}]/gu, "");
  if (compact.length === 0) return "bad_shape";
  const chars = [...compact];
  const most = Math.max(...[...new Set(chars)].map((c) => chars.filter((x) => x === c).length));
  if (chars.length >= 5 && most / chars.length > 0.8) return "bad_shape";
  return null;
}

export const USER_FORTUNE_BODY_ERROR_TEXT: Record<UserFortuneBodyError, string> = {
  too_short: `${USER_FORTUNE_MIN}文字以上で書いてね。`,
  too_long: `全部で${USER_FORTUNE_MAX}文字以内にしてね（3行あわせて）。`,
  too_many_lines: "3行までで書いてね。",
  bad_shape: "言葉として読める形で書いてね。",
};

// Guarantee-like wording is not hard-rejected (kind wording trips it);
// the form warns gently and /admin flags the item for a careful read.
const GUARANTEE_RE =
  /必ず(叶|かな)|絶対に?(うまくいく|叶|かな|大丈夫|両思い|復縁|成功)|100\s*[%％]|病気が治る|お金が入る|相手の気持ちが(分かる|わかる)|告白(は|が)?(成功|うまくいく)/;

export function hasGuaranteeWording(body: string): boolean {
  return GUARANTEE_RE.test(body.normalize("NFKC"));
}

// Duplicate detection: NFKC, kana-folded, whitespace/punctuation/symbols
// stripped (normalizeForCheck), then SHA-256. The hash, never a second
// copy of the text, is what the duplicate check compares.
export function normalizeForDuplicate(body: string): string {
  return normalizeForCheck(body);
}

export async function userFortuneBodyHash(body: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalizeForDuplicate(body)));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Situations from storage / input: allowlist, de-duplicated, capped.
export function parseUserFortuneSituations(raw: unknown): string[] | null {
  if (raw === undefined || raw === null) return [];
  let list: unknown = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  }
  if (!Array.isArray(list)) return null;
  const out: string[] = [];
  for (const v of list) {
    if (!isUserFortuneSituation(v)) return null;
    if (!out.includes(v)) out.push(v);
  }
  return out.length > USER_FORTUNE_MAX_SITUATIONS ? null : out;
}

export type PublicUserFortune = {
  id: number;
  body: string;
  nickname: string;
  level: UserFortuneLevel;
  situations: string[];
  genderSuit: UserFortuneGenderSuit;
  createdAt: number;
  reviewedAt: number | null;
};

export function userFortuneHref(id: number): string {
  return `/kotoba/u${id}`;
}

// "/kotoba/u123" -> 123; anything else (incl. the bundled f001-f427) -> null
export function parseUserFortuneId(segment: string): number | null {
  const m = /^u([1-9]\d*)$/.exec(segment);
  if (!m) return null;
  const id = Number(m[1]);
  return Number.isSafeInteger(id) ? id : null;
}

export function userFortuneLine(body: string): string {
  return body.split("\n").join(" ");
}
