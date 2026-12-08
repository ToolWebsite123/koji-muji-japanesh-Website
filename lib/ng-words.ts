// Nickname check (PRD F2 + Section 4 "sensitive users").
// Runs in the browser for instant feedback AND on the server in F4,
// so the same rules can never be skipped.

import { charCount, NICKNAME_MAX } from "./profile";

// Written in hiragana / lowercase ASCII. Input is normalised the same way
// before matching, so katakana, full-width and mixed case are caught too.
const NG_WORDS = [
  // insults / violence
  "しね", "ころす", "ころして", "うじむし", "ぶす", "ぶさいく", "きもい", "くず", "かす",
  "ごみくず", "ばかやろう", "あほんだら",
  // discriminatory words
  "がいじ", "きちがい", "ちしょう", "かたわ", "ちょん", "しな人", "えた", "ひにん",
  // sexual
  "ちんこ", "ちんぽ", "まんこ", "おっぱい", "せっくす", "えっち", "えろ", "やりまん",
  "やりちん", "れいぷ", "ふぇら", "おなに", "ぱぱかつ", "えんこう", "ばいしゅん",
  // kanji forms
  "死ね", "氏ね", "殺す", "殺して", "自殺", "死にたい", "気違い", "基地外", "池沼", "支那",
  "強姦", "売春", "援交", "淫乱", "糞",
  // English
  "fuck", "shit", "bitch", "sex", "porn", "nigger", "nigga", "rape", "dick", "pussy",
  "kill", "die",
  // self-harm
  "じさつ", "しにたい", "りすか",
];

// Words that are only blocked when they are the WHOLE nickname, because they also
// appear inside normal names (えっちゃん, ありすかわいい, かたわら, grape...)
const NG_EXACT = [
  "えた", "かす", "くず", "えろ", "しな人", "ちょん", "えっち", "ふぇら", "りすか",
  "ひにん", "かたわ", "rape", "die", "kill",
];

// Katakana -> hiragana, full-width -> half-width, lower case, no spaces/symbols
export function normalizeForCheck(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s\p{P}\p{S}ー〜~]/gu, "");
}

const NG_PARTIAL = NG_WORDS.filter((w) => !NG_EXACT.includes(w));

// Longer free text (posts, voices): these short hiragana words also appear inside
// normal sentences (少しねむい, こころすっきり), so only their kanji forms count there.
const NG_TEXT = NG_PARTIAL.filter((w) => !["しね", "ころす", "ころして", "じさつ", "しにたい", "自殺", "死にたい"].includes(w));

// true when free text contains an NG word (self-harm words are handled as "care" instead)
export function hasNgWord(text: string): boolean {
  const norm = normalizeForCheck(text);
  return NG_TEXT.some((w) => norm.includes(w));
}

export type NicknameError = "too_long" | "ng_word" | "personal_info";

// Japanese messages shown under the nickname field
export const NICKNAME_ERROR_TEXT: Record<NicknameError, string> = {
  too_long: `ニックネームは${NICKNAME_MAX}文字以内で入力してください。`,
  ng_word: "使えない言葉がふくまれています。別のニックネームにしてください。",
  personal_info: "電話番号・メールアドレス・URLは入力できません。",
};

// null = OK. Empty nickname is allowed (treated as ひみつ).
export function checkNickname(raw: string): NicknameError | null {
  const text = raw.trim();
  if (text === "") return null;
  if (charCount(text) > NICKNAME_MAX) return "too_long";

  // Personal info: e-mail, URL, or a long run of digits (phone number)
  const half = text.normalize("NFKC").toLowerCase();
  if (/@|https?:|www\.|\.(com|jp|net)\b/.test(half)) return "personal_info";
  if ((half.match(/\d/g) ?? []).length >= 7) return "personal_info";

  const norm = normalizeForCheck(text);
  if (NG_EXACT.includes(norm)) return "ng_word";
  if (NG_PARTIAL.some((w) => norm.includes(w))) return "ng_word";
  return null;
}
