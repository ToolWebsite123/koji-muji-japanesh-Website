// Safety check for user posts (みんなの声ボード, みんなの恋の声).
// Runs in the browser for instant feedback AND on the server, so it can't be skipped.

import { needsCare } from "./contact";
import { hasNgWord } from "./ng-words";

export type UgcTextError = "url" | "email" | "phone" | "sns" | "ng_word";

export const UGC_ERROR_TEXT: Record<UgcTextError, string> = {
  url: "URLやリンクは書けません。",
  email: "メールアドレスは書けません。",
  phone: "電話番号は書けません。",
  sns: "LINE IDやSNSのアカウント、連絡先の交換は書けません。",
  ng_word: "使えない言葉がふくまれています。やさしい言葉に書きかえてね。",
};

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+/;
const URL_RE = /https?:|www\.|[a-z0-9-]+\.(com|net|org|jp|io|me|co|info|xyz|ly|gl|link|app|dev|site|online|shop|tv|cc|biz)\b/;
// LINE / SNS ids and asking to swap contacts
const SNS_RE = [
  /(?<![a-z])(line|らいん|ライン)\s*(id|ＩＤ|あいでぃ|アイディ)?\s*[:：は＝=]?\s*@?[a-z0-9._-]{4,}/,
  /(?<![a-z])id\s*[:：は＝=]\s*@?[a-z0-9._-]{3,}/,
  /(insta|instagram|インスタ|twitter|ツイッター|tiktok|ティックトック|discord|ディスコ|kakao|カカオ)\s*[:：は＝=]?\s*@?[a-z0-9._-]{3,}/,
  /@[a-z0-9._]{3,}/,
  /(line|らいん|ライン|連絡先|れんらくさき|sns|インスタ|insta)\s*(交換|こうかん|教えて|おしえて|ください|送って|まって|待って)/,
  /(?<![a-z])dm\s*(ください|して|まって|待って|ちょうだい|送って)/,
];

// null = OK. Self-harm words are NOT an error here: use needsCare() for those.
export function checkUgcText(raw: string): UgcTextError | null {
  const t = raw.normalize("NFKC").toLowerCase();
  if (EMAIL.test(t)) return "email";
  if (URL_RE.test(t)) return "url";
  // 10+ digits in a row (spaces / dashes allowed between them) = phone number
  for (const m of t.matchAll(/\d[\d\s\-‐－ー()]{8,}\d/g)) {
    if ((m[0].match(/\d/g) ?? []).length >= 10) return "phone";
  }
  if (SNS_RE.some((re) => re.test(t))) return "sns";
  if (hasNgWord(raw)) return "ng_word";
  return null;
}

export { needsCare };
