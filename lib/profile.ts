// The draw form's questions and answers (PRD F2).
// Option ids are short English slugs: they become fortune tags in F4
// and are safe to send to analytics (no personal data).

export const SECRET = "secret" as const;

export type Option = { id: string; label: string };

// Every question includes a "ひみつ" (prefer not to say) choice
const secret: Option = { id: SECRET, label: "ひみつ" };

export const HONORIFICS = [
  { id: "san", label: "さん" },
  { id: "chan", label: "ちゃん" },
  { id: "kun", label: "くん" },
  { id: "sama", label: "さま" },
  { id: "none", label: "つけない" },
  secret,
] as const satisfies readonly Option[];

export const GENDERS = [
  { id: "female", label: "女性" },
  { id: "male", label: "男性" },
  { id: "other", label: "その他" },
  secret,
] as const satisfies readonly Option[];

export const LIFE_STAGES = [
  { id: "junior-high", label: "中学生" },
  { id: "high-school", label: "高校生" },
  { id: "college", label: "大学生・専門学生" },
  { id: "working", label: "社会人" },
  { id: "other", label: "その他" },
  secret,
] as const satisfies readonly Option[];

export const RELATIONS = [
  { id: "classmate", label: "同じ学校・クラス" },
  { id: "coworker", label: "同じ職場・バイト先" },
  { id: "friend", label: "友だち" },
  { id: "online", label: "SNS・アプリで知り合った" },
  { id: "partner", label: "恋人" },
  { id: "ex", label: "元恋人" },
  { id: "other", label: "その他" },
  secret,
] as const satisfies readonly Option[];

// 17 love statuses (PRD F2 asks for 14+). Ids match the future /status/... pages.
export const LOVE_STATUSES = [
  { id: "kataomoi", label: "片思い中" },
  { id: "kininaru", label: "気になる人がいる" },
  { id: "ryouomoi-kamo", label: "両思いかも" },
  { id: "kokuhaku-mayoi", label: "告白しようか迷い中" },
  { id: "kokuhaku-henji", label: "告白の返事待ち" },
  { id: "henshin-machi", label: "返信待ち" },
  { id: "kidoku-through", label: "既読スルー中" },
  { id: "midoku-through", label: "未読スルー中" },
  { id: "tsukiai-hajime", label: "付き合いはじめ" },
  { id: "koukaichu", label: "交際中" },
  { id: "kentaiki", label: "マンネリ気味" },
  { id: "kenka", label: "けんか中" },
  { id: "enkyori", label: "遠距離恋愛中" },
  { id: "shitsuren", label: "失恋したばかり" },
  { id: "fukuen", label: "復縁したい" },
  { id: "wasurerarenai", label: "忘れられない人がいる" },
  { id: "deai", label: "出会いがほしい" },
  secret,
] as const satisfies readonly Option[];

// One nickname limit everywhere (Group C item 21): 16 grapheme clusters
// (what a person counts as one character: a family emoji or a flag is 1).
export const NICKNAME_MAX = 16;
// HTML maxLength counts UTF-16 code units, not graphemes, so maxLength=16
// would stop a nickname of 16 emoji at 8. Nickname inputs use this larger
// UTF-16 cap (room for ZWJ emoji sequences) and the grapheme limit above
// is enforced in code (checkNickname / aishoNameError / soulmate), on the
// server too for every endpoint that accepts a nickname.
export const NICKNAME_INPUT_MAX_LENGTH = NICKNAME_MAX * 16;

export type Profile = {
  nickname: string; // "" = ひみつ (shown as "あなた")
  honorific: string;
  gender: string;
  targetGender: string;
  lifeStage: string;
  relation: string;
  status: string;
  blur: boolean;
};

export const DEFAULT_PROFILE: Profile = {
  nickname: "",
  honorific: SECRET,
  gender: SECRET,
  targetGender: SECRET,
  lifeStage: SECRET,
  relation: SECRET,
  status: SECRET,
  blur: false,
};

const isOneOf = (list: readonly Option[], value: unknown): value is string =>
  typeof value === "string" && list.some((o) => o.id === value);

// Turn any stored or received data into a safe Profile (unknown values -> ひみつ)
export function normalizeProfile(input: unknown): Profile {
  const o = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const pick = (list: readonly Option[], v: unknown) => (isOneOf(list, v) ? v : SECRET);
  return {
    nickname: typeof o.nickname === "string" ? o.nickname.trim().slice(0, NICKNAME_INPUT_MAX_LENGTH) : "",
    honorific: pick(HONORIFICS, o.honorific),
    gender: pick(GENDERS, o.gender),
    targetGender: pick(GENDERS, o.targetGender),
    lifeStage: pick(LIFE_STAGES, o.lifeStage),
    relation: pick(RELATIONS, o.relation),
    status: pick(LOVE_STATUSES, o.status),
    blur: o.blur === true,
  };
}

// Number of characters as people count them: grapheme clusters via
// Intl.Segmenter (a ZWJ family emoji, a flag, or か + combining mark = 1).
// Falls back to code points where Intl.Segmenter is unavailable.
const graphemeSegmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter("ja", { granularity: "grapheme" })
    : null;

export function charCount(text: string): number {
  if (!graphemeSegmenter) return [...text].length;
  let n = 0;
  for (const _segment of graphemeSegmenter.segment(text)) n++;
  return n;
}
