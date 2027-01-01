// 「この言葉について」 enrichment for /kotoba/[id] (audit C2/M3 follow-up):
// every sentence is built only from this fortune's own real fields
// (level, odds table, action_tip, lucky color/time, status notes) —
// nothing invented, no reviews or counts. Kept out of lib/kotoba.ts so
// the client-side /kotoba list bundle does not grow.

import { DAIDAIKICHI_DAILY_LIMIT, KIKKYO_ODDS } from "./draw";
import { KIKKYO_LABEL, type Kikkyo } from "./kikkyo";
import { STATUS_GROUP_LABEL, type Fortune, type StatusGroup } from "./fortunes";
import { kotobaLine } from "./kotoba";

// One gentle reading note per level, matching the site's own wording
// (大凶 = 立ち止まって整える合図, 末吉 = あとから開く, and so on).
const LEVEL_NOTE: Record<Kikkyo, string> = {
  daidaikichi: "大大吉は、大安や行事の日だけ出る特別な運勢です",
  daikichi: "大吉は、恋みくじの中でいちばん上の運勢で、背中をそっと押す言葉が届きます",
  chukichi: "中吉は、大吉の次に良い運勢で、流れが少しずつ整っていく読み方をします",
  shokichi: "小吉は、小さな良い流れが来ている運勢で、身近な一歩が効いてきます",
  kichi: "吉は、穏やかに良い運勢で、今のペースを大切にする読み方をします",
  suekichi: "末吉は、あとから開いていく運勢で、今の小ささだけで比べない読み方をします",
  daikyo: "大凶は、悪いことの予言ではなく、立ち止まって整える合図として読む運勢です",
};

export type KotobaAbout = {
  /** Paragraphs for the この言葉について section, in display order. */
  paragraphs: string[];
  /** Status-group notes from kaisetsu_by_status, when this fortune has them. */
  statusNotes: { label: string; text: string }[];
};

export function kotobaAbout(f: Fortune): KotobaAbout {
  const level = KIKKYO_LABEL[f.kikkyo];
  const odds =
    f.kikkyo === "daidaikichi"
      ? `サイト全体で1日に${DAIDAIKICHI_DAILY_LIMIT}通までしか出ないので、出会えたら特別な一日です。`
      : `ふだんの日は${KIKKYO_ODDS.normal[f.kikkyo]}%の確率で${level}が出ます（大安の日は割合が変わります）。`;
  const paragraphs = [
    `この言葉は、${level}の恋みくじ「${kotobaLine(f)}」です。${LEVEL_NOTE[f.kikkyo]}。${odds}`,
    `この言葉と一緒に届く今日のラッキーアクションは「${f.action_tip}」、ラッキーカラーは${f.lucky_color}、ラッキータイムは${f.lucky_time}です。気持ちを切りかえるための小さなヒントとして、できそうなものだけ試してみてください。`,
  ];
  const statusNotes = Object.entries(f.kaisetsu_by_status ?? {})
    .filter((entry): entry is [StatusGroup, string] => Boolean(entry[1]))
    .map(([group, text]) => ({ label: STATUS_GROUP_LABEL[group], text }));
  return { paragraphs, statusNotes };
}
