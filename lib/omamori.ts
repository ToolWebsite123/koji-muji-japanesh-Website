// 大凶 care (Step 7): a kind note and one 「おまもりの言葉」. All text is original.

export const DAIKYO_CARE = {
  title: "大凶は、ここから上がっていくしるし",
  body: [
    "大凶が出ても、悪いことが起きるわけではありません。今日は「足もとを見なおすといい日」というメッセージです。",
    "うまくいかない気持ちの日こそ、自分にいちばんやさしくしてあげてね。下の言葉を、今日のお守りにどうぞ。",
  ],
};

export const SUEKICHI_CARE = {
  title: "末吉は、小さな幸せが芽を出すしるし",
  body: [
    "末吉は「まだ小さいけれど、育っていく幸せ」という意味です。今日の結果で、恋の行方が決まるわけではありません。",
    "あせらなくて大丈夫。今日は自分の気持ちを整える日にして、小さな一歩だけ選んでみてね。",
  ],
};

// Concrete, gentle reset actions shown under a low result (original text)
export const CARE_ACTIONS = [
  "深呼吸を3回。吸うときより、吐くときにゆっくり数えてみてね。",
  "温かい飲み物をひと口飲んで、肩の力を抜こう。",
  "今日は大きな決断をしなくて大丈夫。気持ちは、明日の朝にもう一度聞いてみよう。",
] as const;

// Same help resource already linked from /disclaimer (no new numbers invented)
export const HELP_LINK = {
  href: "https://www.mhlw.go.jp/mamorouyokokoro/",
  label: "厚生労働省「まもろうよ こころ」",
} as const;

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
