// 大凶 care (Step 7): a kind note and one 「おまもりの言葉」. All text is original.

export const DAIKYO_CARE = {
  title: "大凶は、ここから上がっていくしるし",
  body: [
    "大凶が出ても、悪いことが起きるわけではありません。今日は「足もとを見なおすといい日」というメッセージです。",
    "うまくいかない気持ちの日こそ、自分にいちばんやさしくしてあげてね。下の言葉を、今日のお守りにどうぞ。",
  ],
};

export const OMAMORI_WORDS = [
  "わたしの心は、わたしが守る",
  "うまくいかない日も、わたしの価値は変わらない",
  "今日はゆっくりでいい。明日のわたしにバトンをわたそう",
  "雨のあとの空気は、いちばん澄んでいる",
  "あせらない。恋は競争じゃない",
  "ため息をひとつついたら、深呼吸もひとつ",
  "落ちこんだぶんだけ、人にやさしくなれる",
  "今日のわたしに「おつかれさま」を言おう",
  "大丈夫。ちゃんと前に進んでいる",
  "笑えない日は、無理に笑わなくていい",
  "いちばん底の日は、あとは上がるだけの日",
  "わたしを大切にしてくれる人を、わたしも大切にする",
] as const;

// Same result page = same words (so a reload doesn't change the お守り)
export function omamoriFor(seed: string): string {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return OMAMORI_WORDS[h % OMAMORI_WORDS.length];
}
