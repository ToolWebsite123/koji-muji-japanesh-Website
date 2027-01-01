// 12星座・今日の恋愛運 (Phase D): a date-deterministic ranking of the 12
// signs. The same fortune day always gives the same ranking for everyone,
// and it changes the next day (04:00 JST, via fortuneDay in lib/time.ts).
// All lines are original writing for this site and deliberately gentle:
// even 12位 is "ゆっくり整える日", never a bad-luck verdict. This is a
// playful 目安, not an astrological prediction.

import { STAR_SIGNS, type StarSign } from "./tanjoubi";

export const SEIZA_DISCLAIMER =
  "今日の恋愛運ランキングは、日付から決まる遊びの目安です。星座で恋の結果が決まるわけではありません。順位が低めの日は「ゆっくり整える日」として、自分の気持ちと体を大切にしてください。";

export type DailySeizaEntry = {
  rank: number; // 1-12, unique within a day
  sign: StarSign;
  stars: 1 | 2 | 3 | 4 | 5; // 恋愛運の目安
  headline: string;
  text: string;
  luckyAction: string;
  luckyColor: string;
};

// FNV-1a 32-bit, same family as lib/aisho.ts.
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const DAY_SHAPE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidSeizaDay(day: string): boolean {
  if (!DAY_SHAPE.test(day)) return false;
  const [y, mo, d] = [Number(day.slice(0, 4)), Number(day.slice(5, 7)), Number(day.slice(8, 10))];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

// Original lines per rank band. The pick inside a band is deterministic
// per sign+day, so two signs in the same band usually read differently.
const BANDS: { upTo: number; stars: 1 | 2 | 3 | 4 | 5; headlines: string[]; texts: string[] }[] = [
  {
    upTo: 3,
    stars: 5,
    headlines: ["気持ちが届きやすい日", "笑顔が恋を近づける日", "素直さが輝く日"],
    texts: [
      "今日は思ったことを素直に伝えると、相手の心に届きやすい日です。短いあいさつや「ありがとう」から始めてみてください。",
      "明るい空気が味方してくれる日。気になる人とのなんでもない会話が、思った以上に弾みそうです。",
      "あなたの良さが自然に伝わる日です。無理に飾らず、いつもの笑顔でいることがいちばんの近道です。",
    ],
  },
  {
    upTo: 6,
    stars: 4,
    headlines: ["穏やかに距離が縮まる日", "聞き上手が効く日", "小さな気づかいが届く日"],
    texts: [
      "急がなくても、ふたりの距離が少しずつ縮まっていく日です。相手の話を最後まで聞く余裕が、信頼を深めてくれます。",
      "さりげない気づかいが相手の心に残りやすい日。前に話していたことを覚えていると伝えてみてください。",
      "穏やかなやりとりが似合う日です。短いメッセージでも、気持ちはちゃんと伝わります。",
    ],
  },
  {
    upTo: 9,
    stars: 3,
    headlines: ["自分のペースを大切にしたい日", "言葉を選ぶと伝わる日", "ひと休みも恋のうちの日"],
    texts: [
      "今日は相手に合わせすぎず、自分のペースを大切にしたい日です。無理のない範囲の連絡が、ちょうどよく届きます。",
      "気持ちを言葉にするときは、少しだけ選んで伝えるのがおすすめです。短くても、丁寧なひと言が効きます。",
      "盛り上げようとしなくて大丈夫な日。静かな時間を一緒に過ごすことも、ふたりの大切な時間です。",
    ],
  },
  {
    upTo: 12,
    stars: 2,
    headlines: ["ゆっくり整える日", "自分を大切にしたい日", "明日のための種まきの日"],
    texts: [
      "今日は恋をがんばるより、心と体をゆっくり整える日です。好きなものを食べて休むことが、明日のあなたの魅力になります。",
      "相手の反応を気にしすぎて疲れやすい日。返事を急がせず、自分の好きなことに時間を使ってみてください。",
      "目に見える進展はなくても大丈夫。今日の小さな気づかいやあいさつが、明日のふたりの種になります。",
    ],
  },
];

const LUCKY_ACTIONS = [
  "気になる人に、短く明るいあいさつをひとつ送る",
  "「ありがとう」をいつもより丁寧に伝える",
  "相手の好きなものを、ひとつだけ質問してみる",
  "好きな飲み物をゆっくり味わって、気持ちを整える",
  "鏡の前で笑顔を作ってから一日を始める",
  "行ったことのない道を少しだけ歩いてみる",
  "好きな曲を一曲、最後までじっくり聴く",
  "身の回りをひとつだけ整えて、気持ちもすっきりさせる",
  "大切な人に「今日もおつかれさま」と一言送る",
  "空を見上げて、ゆっくり深呼吸をする",
  "前に相手が話していたことを、覚えていると伝える",
  "今日のうれしかったことを、一行だけ書き留める",
];

const LUCKY_COLORS = [
  "さくら色", "空色", "若葉色", "レモン色", "ラベンダー", "珊瑚色",
  "ミント色", "あんず色", "水色", "藤色", "桃色", "若草色",
];

// Ranking for one fortune day ("YYYY-MM-DD"). Returns [] for a malformed
// day instead of inventing a ranking. Order-free and stable: the sort key
// depends only on (day, sign id), with sign id as a tie-breaker so the
// result never depends on sort implementation details.
export function dailySeizaRanking(day: string): DailySeizaEntry[] {
  if (!isValidSeizaDay(day)) return [];
  const scored = STAR_SIGNS.map((sign) => ({ sign, score: hash(`seiza:${day}:${sign.id}`) }));
  scored.sort((a, b) => b.score - a.score || (a.sign.id < b.sign.id ? -1 : 1));
  return scored.map(({ sign }, i) => {
    const rank = i + 1;
    const band = BANDS.find((b) => rank <= b.upTo) ?? BANDS[BANDS.length - 1];
    const pick = hash(`seiza-text:${day}:${sign.id}`) % band.headlines.length;
    return {
      rank,
      sign,
      stars: band.stars,
      headline: band.headlines[pick],
      text: band.texts[pick],
      luckyAction: LUCKY_ACTIONS[hash(`seiza-action:${day}:${sign.id}`) % LUCKY_ACTIONS.length],
      luckyColor: LUCKY_COLORS[hash(`seiza-color:${day}:${sign.id}`) % LUCKY_COLORS.length],
    };
  });
}

export function dailySeizaForSign(day: string, signId: string): DailySeizaEntry | null {
  return dailySeizaRanking(day).find((e) => e.sign.id === signId) ?? null;
}
