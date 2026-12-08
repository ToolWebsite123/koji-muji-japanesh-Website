// ふたり相性みくじ (Step 5). Runs fully in the browser: the two nicknames are never sent
// to the server. The same pair gets the same result all day (changes at 04:00 JST),
// so "one per day per pair" needs no storage at all. All text is original.

import { charCount } from "./profile";

export type AishoRank = "daikichi" | "chukichi" | "kichi" | "shokichi" | "suekichi";

export const AISHO_RANK_LABEL: Record<AishoRank, string> = {
  daikichi: "大吉",
  chukichi: "中吉",
  kichi: "吉",
  shokichi: "小吉",
  suekichi: "末吉",
};

// Kind by design: no 凶 in 相性みくじ
const RANK_WEIGHTS: [AishoRank, number][] = [
  ["daikichi", 20],
  ["chukichi", 30],
  ["kichi", 25],
  ["shokichi", 15],
  ["suekichi", 10],
];

export type AishoResult = {
  id: string;
  rank: AishoRank;
  title: string; // what kind of pair today
  lines: [string, string, string];
  kaisetsu: string[];
  next: string; // 次の一歩
};

export const AISHO: AishoResult[] = [
  {
    id: "a01",
    rank: "daikichi",
    title: "ことばがなくても通じあうふたり",
    lines: ["となりにいるだけで", "心がふっとほどける", "そんなふたりの日"],
    kaisetsu: [
      "今日のふたりは、気持ちの波がよく合う日。",
      "むずかしい話をしなくても、同じものを見て笑えるだけで十分につながれます。",
      "いつもより少しだけ素直になると、相手もきっと素直に返してくれます。",
    ],
    next: "相手が好きなものの話を、ひとつ聞いてみる",
  },
  {
    id: "a02",
    rank: "daikichi",
    title: "おたがいの味方になれるふたり",
    lines: ["がんばる背中に", "そっと手をそえる", "それがふたりの強さ"],
    kaisetsu: [
      "相手のがんばりに気づける日です。",
      "大きなことをしなくても「見てたよ」のひと言が、相手にとっていちばんの応援になります。",
      "あなたが支えたぶん、あなたも支えてもらえる相性です。",
    ],
    next: "「おつかれさま」をいつもよりていねいに伝える",
  },
  {
    id: "a03",
    rank: "daikichi",
    title: "笑いのツボが同じふたり",
    lines: ["同じところで笑って", "同じところでうなずく", "それだけで今日は満点"],
    kaisetsu: [
      "ふたりの空気がいちばん明るくなる日。",
      "ちょっとした冗談や、なんでもない話が、ふたりの距離を近づけてくれます。",
      "まじめな話は明日でも大丈夫。今日は楽しい時間を大切にして。",
    ],
    next: "最近おもしろかったことを、ひとつ話してみる",
  },
  {
    id: "a04",
    rank: "chukichi",
    title: "ペースはちがっても同じ方向を向くふたり",
    lines: ["歩く速さはちがっても", "向かう先は同じ", "ゆっくり合わせていこう"],
    kaisetsu: [
      "ふたりのペースに少し差が出やすい日です。",
      "でも、それは相性が悪いのではなく、おたがいのリズムがあるということ。",
      "急がせず、待ちすぎず、ちょうどいい速さを探してみて。",
    ],
    next: "次に話す時間を、相手の都合に合わせて提案する",
  },
  {
    id: "a05",
    rank: "chukichi",
    title: "聞き上手と話し上手のふたり",
    lines: ["話したい気持ちと", "聞きたい気持ちが", "ちょうどよく重なる日"],
    kaisetsu: [
      "今日は会話がよく弾む相性です。",
      "どちらかが話して、どちらかがうなずく。その役割が自然と決まるふたり。",
      "いつも聞き役のほうが、今日は少し自分の話をしてみると新鮮です。",
    ],
    next: "いつもとは逆に、今日は自分から話題をふってみる",
  },
  {
    id: "a06",
    rank: "chukichi",
    title: "やさしさがめぐるふたり",
    lines: ["あなたのやさしさが", "まわりまわって", "あなたにかえってくる"],
    kaisetsu: [
      "相手を思って動いたことが、あとからちゃんと伝わる日です。",
      "すぐに反応がなくても、気にしすぎなくて大丈夫。",
      "やさしさは時間をかけて、ふたりの信頼に変わっていきます。",
    ],
    next: "相手が喜びそうな小さなことを、見返りを考えずにひとつする",
  },
  {
    id: "a07",
    rank: "kichi",
    title: "少しずつ近づいていくふたり",
    lines: ["一歩ずつでいい", "昨日より今日", "少しだけ近くへ"],
    kaisetsu: [
      "ふたりの距離が、ゆっくり縮まっていく相性です。",
      "一気に仲よくなろうとしなくて大丈夫。小さなやりとりの積み重ねが、いちばんの近道になります。",
      "今日はあいさつや短いメッセージくらいの軽さがちょうどいい日。",
    ],
    next: "自分から短いあいさつをひとつ送る",
  },
  {
    id: "a08",
    rank: "kichi",
    title: "ちがうからこそ惹かれあうふたり",
    lines: ["自分にないものを", "相手が持っている", "だから気になる"],
    kaisetsu: [
      "好きなものや考えかたが少しちがうふたり。",
      "そのちがいは、ぶつかる理由ではなく、おたがいの世界を広げてくれる理由になります。",
      "「どうしてそう思うの？」と興味を持って聞いてみると、新しい一面が見えてきます。",
    ],
    next: "相手が好きなものを、ひとつ試してみる",
  },
  {
    id: "a09",
    rank: "kichi",
    title: "気づかいが届くふたり",
    lines: ["小さな気づかいが", "今日はちゃんと", "相手に届く日"],
    kaisetsu: [
      "ふだんは見過ごされがちな気配りが、今日は相手の心に残りやすい日です。",
      "体調を気にかける、話をちゃんと覚えている。そんなさりげないことが効きます。",
      "がんばりすぎず、自然にできる範囲で十分です。",
    ],
    next: "前に相手が話していたことを、覚えていると伝える",
  },
  {
    id: "a10",
    rank: "shokichi",
    title: "言葉をたいせつにしたいふたり",
    lines: ["思っているだけでは", "伝わらないこともある", "今日はことばにしてみよう"],
    kaisetsu: [
      "今日のふたりは、気持ちが言葉になりにくい日。",
      "「わかってくれているはず」と思っても、ちゃんと伝えたほうが安心できます。",
      "長い文章でなくて大丈夫。ひと言の「ありがとう」から始めてみて。",
    ],
    next: "心の中で思っている「ありがとう」を、声や文字にする",
  },
  {
    id: "a11",
    rank: "shokichi",
    title: "ひと休みが似合うふたり",
    lines: ["今日はがんばらなくていい", "そばにいるだけで", "ふたりは大丈夫"],
    kaisetsu: [
      "どちらかが少しつかれていそうな日です。",
      "盛り上げようとしたり、答えを出そうとしたりしなくて大丈夫。",
      "静かな時間を一緒にすごすことが、今日のふたりにはいちばんのごほうびです。",
    ],
    next: "返事を急がせず、相手のペースを待ってみる",
  },
  {
    id: "a12",
    rank: "shokichi",
    title: "おたがいを知っていく途中のふたり",
    lines: ["まだ知らないことが", "たくさんあるのは", "これからが楽しみということ"],
    kaisetsu: [
      "ふたりはまだ、おたがいを知っていく途中。",
      "思いこみで決めつけず、相手のことを少しずつ知っていくのが今日のテーマです。",
      "質問はひとつで十分。答えをちゃんと聞くことが、いちばんの近道です。",
    ],
    next: "相手に聞いてみたかった質問を、ひとつだけしてみる",
  },
  {
    id: "a13",
    rank: "suekichi",
    title: "ゆっくり育てていくふたり",
    lines: ["花はすぐには咲かない", "だからこそ", "咲いた日がうれしい"],
    kaisetsu: [
      "今日はふたりの気持ちが少しすれちがいやすい日。",
      "でも末吉は「あとからよくなる」というしるしです。今の小さなもやもやは、ふたりが深まる前ぶれかもしれません。",
      "今日は結論を急がず、明日のふたりにまかせてみて。",
    ],
    next: "気になることがあっても、今日は一晩おいてから話す",
  },
  {
    id: "a14",
    rank: "suekichi",
    title: "すれちがいも思い出になるふたり",
    lines: ["うまくいかない日も", "あとから思えば", "ふたりの大切な一ページ"],
    kaisetsu: [
      "タイミングが合わなかったり、言葉が足りなかったりしやすい日です。",
      "すれちがいはどんなふたりにもあるもの。大事なのは、そのあとの向き合いかたです。",
      "自分を責めすぎず、相手を責めすぎず、やわらかい気持ちでいきましょう。",
    ],
    next: "「さっきはごめんね」「大丈夫だよ」をためらわずに言う",
  },
  {
    id: "a15",
    rank: "suekichi",
    title: "自分を大切にするとうまくいくふたり",
    lines: ["相手を思う気持ちと", "同じくらい", "自分のことも大切に"],
    kaisetsu: [
      "今日は相手のことを考えすぎて、自分がつかれてしまいやすい日。",
      "あなたが元気でいることが、ふたりにとっていちばんうれしいことです。",
      "好きなものを食べて、ゆっくり休んで。明日のあなたは、きっと今日よりやさしくなれます。",
    ],
    next: "今日は自分の好きなことをひとつして、心を休める",
  },
];

export const AISHO_NAME_MAX = 12;

// Same person written differently (全角/半角, カタカナ/ひらがな, spaces) = same name
export function normalizeName(name: string): string {
  return name
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

// Order does not matter: A×B is the same pair as B×A
export function pairKey(a: string, b: string): string {
  return [normalizeName(a), normalizeName(b)].sort().join("\u0001");
}

// FNV-1a 32-bit: small, stable, good enough to spread pairs evenly
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function aishoFor(a: string, b: string, day: string): AishoResult {
  const key = `${day}|${pairKey(a, b)}`;
  const total = RANK_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  let roll = hash(`rank:${key}`) % total;
  let rank: AishoRank = "kichi";
  for (const [r, w] of RANK_WEIGHTS) {
    if (roll < w) {
      rank = r;
      break;
    }
    roll -= w;
  }
  const pool = AISHO.filter((x) => x.rank === rank);
  return pool[hash(`pick:${key}`) % pool.length];
}

export function aishoNameError(name: string): "empty" | "too_long" | null {
  const t = name.trim();
  if (!t) return "empty";
  if (charCount(t) > AISHO_NAME_MAX) return "too_long";
  return null;
}
