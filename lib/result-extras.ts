// Result extras (Phase B): 縁地・禁忌・開運物・開運人・開運食 and a short
// original poem, chosen deterministically from the fortune id + date.
// The same fortune on the same day always shows the same extras (so a
// reload or a shared screenshot matches), and nothing is stored or sent
// anywhere. All wording is original and teen-safe: public daytime places,
// people described by kind traits (never a stranger to meet), food and
// objects that need no purchase, and 禁忌 phrased as gentle care, not fear.

export const RESULT_EXTRA_KEYS = ["enchi", "kinki", "kaiunMono", "kaiunHito", "kaiunShoku"] as const;
export type ResultExtraKey = (typeof RESULT_EXTRA_KEYS)[number];

export const RESULT_EXTRA_LABEL: Record<ResultExtraKey, string> = {
  enchi: "縁地",
  kinki: "禁忌",
  kaiunMono: "開運物",
  kaiunHito: "開運人",
  kaiunShoku: "開運食",
};

export type ResultExtraItem = {
  key: ResultExtraKey;
  label: string;
  value: string;
  note: string;
};

export type ResultPoem = {
  title: string;
  lines: readonly string[];
};

export type ResultExtras = {
  fortuneId: string;
  date: string; // "YYYY-MM-DD"
  items: ResultExtraItem[]; // always the five keys, in RESULT_EXTRA_KEYS order
  poem: ResultPoem;
};

type PoolEntry = { value: string; note: string };

export const RESULT_EXTRA_POOLS: Record<ResultExtraKey, readonly PoolEntry[]> = {
  enchi: [
    { value: "本屋さんの文庫コーナー", note: "気になる一冊を手に取ると、会話のきっかけが見つかりやすい日。" },
    { value: "図書館の明るい窓際", note: "静かな場所で心が整うと、自分の気持ちも見えやすくなります。" },
    { value: "駅前の花屋さんの前", note: "季節の花を眺めるだけで、やさしい話題がひとつ増えます。" },
    { value: "公園のベンチ（明るい時間に）", note: "空を見上げて深呼吸。焦る気持ちを少しゆるめましょう。" },
    { value: "カフェの窓際の席", note: "温かい飲み物と一緒に、今日のうれしかったことを思い出して。" },
    { value: "文房具屋さんの色ペンコーナー", note: "好きな色を選ぶ時間は、自分の「好き」を確かめる時間です。" },
    { value: "学校や職場の掲示板の前", note: "新しいお知らせの中に、参加してみたいことがあるかも。" },
    { value: "神社の境内の木陰", note: "手を合わせて一息。願いは短く、自分の言葉で大丈夫です。" },
    { value: "パン屋さんの焼きたての棚", note: "いい香りの場所では、自然と笑顔になりやすいものです。" },
    { value: "川沿いの散歩道", note: "歩きながら考えると、からまった気持ちがほどけやすくなります。" },
    { value: "雑貨屋さんのポストカード売り場", note: "誰かに送りたくなる一枚が、気持ちのヒントになります。" },
    { value: "夕方の商店街", note: "人のいる明るい通りで、日常のあたたかさを感じてみて。" },
  ],
  kinki: [
    { value: "返信の速さで気持ちを決めること", note: "返信が遅い日は、相手にも事情があるだけかもしれません。" },
    { value: "夜更かしして考えすぎること", note: "眠い頭の結論は当てになりません。続きは明日の自分へ。" },
    { value: "占いを何度も引き直すこと", note: "今日の言葉をひとつだけ、大切に持ち帰りましょう。" },
    { value: "相手のSNSを何度も見に行くこと", note: "見る回数を減らすと、自分の時間が戻ってきます。" },
    { value: "自分を責める言葉を口にすること", note: "「だめだ」の代わりに「今日は疲れてる」と言ってみて。" },
    { value: "空腹のまま大事な話をすること", note: "まず食べて、落ち着いてから。それだけで話は変わります。" },
    { value: "噂話をそのまま信じること", note: "確かめていない話で、心を決めなくて大丈夫です。" },
    { value: "返信を急かすメッセージを重ねること", note: "待つ時間も、相手を信じる練習になります。" },
    { value: "比べる相手を増やすこと", note: "比べるのは昨日の自分だけで十分です。" },
    { value: "無理に明るく振る舞うこと", note: "疲れた日は疲れた顔で大丈夫。休むことも前進です。" },
    { value: "大事な約束をあいまいにすること", note: "日時は言葉で確かめ合うと、すれ違いが減ります。" },
    { value: "寝る直前までスマホを見続けること", note: "画面を閉じて、明日の楽しみをひとつ考えてみて。" },
  ],
  kaiunMono: [
    { value: "星のシール", note: "ノートの隅にひとつ。家にあるシールで十分です。" },
    { value: "淡いピンクのリボン", note: "かばんや髪に小さく添えると、気分がやわらぎます。" },
    { value: "小さなメモ帳", note: "うれしかった一言を書き留める場所を作りましょう。" },
    { value: "お気に入りのペン", note: "書く手が進むと、気持ちも言葉にしやすくなります。" },
    { value: "折り紙で折った小さな鶴", note: "願いを込めて折る時間そのものが、心を整えます。" },
    { value: "四つ葉のしおり", note: "本のあいだに挟んで、開くたびに小さな幸運を。" },
    { value: "白いハンカチ", note: "清潔な一枚は、自分を大切にしている合図です。" },
    { value: "丸い形のキーホルダー", note: "丸は「縁」の形。触れるたびにほっとできます。" },
    { value: "好きな香りのハンドクリーム", note: "手元が整うと、所作までやさしくなります。" },
    { value: "水色の付箋", note: "やることを一つだけ書いて、終わったら剥がす楽しみを。" },
    { value: "小さな巾着袋", note: "大切なものをひとまとめに。心もまとまりやすくなります。" },
    { value: "金色のクリップ", note: "書類やノートにひとつ。きらりと目印になります。" },
  ],
  kaiunHito: [
    { value: "話を最後まで聞いてくれる友だち", note: "聞いてくれる人のそばでは、本音が言葉になりやすい日。" },
    { value: "笑顔で挨拶してくれる人", note: "挨拶を返してみると、場の空気があたたかくなります。" },
    { value: "約束の時間を守る人", note: "時間を大切にする人とは、信頼が育ちやすくなります。" },
    { value: "「ありがとう」をよく言う人", note: "感謝の言葉は、近くにいるだけで伝染します。" },
    { value: "本や音楽の話が合う人", note: "好きなものが同じだと、会話が自然に続きます。" },
    { value: "困ったときに声をかけてくれる人", note: "助けてもらったら、小さくてもお礼を返しましょう。" },
    { value: "趣味を楽しんでいる人", note: "夢中な姿は、自分の「好き」を思い出させてくれます。" },
    { value: "落ち着いて話す年上の人", note: "相談は、信頼できる身近な大人にも頼って大丈夫です。" },
    { value: "一緒に笑える家族や友だち", note: "何でもない笑いが、いちばんの充電になります。" },
    { value: "努力を続けている人", note: "がんばる姿を見ると、自分の背中も押されます。" },
    { value: "動物や植物にやさしい人", note: "やさしさの使い方が上手な人から、学べることがあります。" },
    { value: "自分のペースを大切にしている人", note: "急がない人といると、焦りがほどけていきます。" },
  ],
  kaiunShoku: [
    { value: "いちごミルク", note: "甘くてやさしい一杯。ほっとする時間をどうぞ。" },
    { value: "卵焼き", note: "ほんのり甘い味は、朝の気持ちを整えてくれます。" },
    { value: "温かいみそ汁", note: "温かいものは、心の緊張もゆるめてくれます。" },
    { value: "りんご", note: "しゃきっとした食感で、気分を切り替えましょう。" },
    { value: "ヨーグルトとはちみつ", note: "朝のひと口が、一日の調子を整えます。" },
    { value: "梅干しのおにぎり", note: "きゅっと酸っぱい味で、頭がすっきりします。" },
    { value: "焼きたてのパン", note: "いい香りは、それだけで小さなご褒美です。" },
    { value: "みかん", note: "皮をむく香りで、冬の心がほぐれます。" },
    { value: "コーンスープ", note: "温かくて甘い味は、疲れた日にぴったりです。" },
    { value: "バナナ", note: "手軽なエネルギー補給で、午後も元気に。" },
    { value: "抹茶ラテ", note: "ほろ苦さと甘さのバランスが、落ち着きをくれます。" },
    { value: "チーズトースト", note: "こんがり焼けた香りで、朝が少し楽しみになります。" },
  ],
};

// Original short poems, written for this site. Three lines each.
export const RESULT_POEMS: readonly ResultPoem[] = [
  { title: "ことりの便り", lines: ["朝の光を　くちばしに", "小さな願いを　運んでく", "今日のあなたに　届きますように"] },
  { title: "夕空の約束", lines: ["夕焼け色の　帰り道", "言えなかった　ありがとう", "明日はきっと　言えるはず"] },
  { title: "星あかり", lines: ["遠い星ほど　よく見える", "近くの笑顔も　忘れずに", "今日の幸せは　足もとに"] },
  { title: "雨上がり", lines: ["雨のあとの　水たまり", "空を映して　きらきらと", "涙のあとも　光は来る"] },
  { title: "さくらの頃", lines: ["花びらひとつ　肩に乗り", "春の知らせを　告げている", "心のつぼみも　もうすぐ開く"] },
  { title: "月の手紙", lines: ["月に書いた　短い手紙", "返事はなくても　大丈夫", "書いた気持ちが　宝もの"] },
  { title: "風の通り道", lines: ["風が運ぶ　花の香り", "ふと振り向く　その先に", "うれしい偶然　待っている"] },
  { title: "小さな灯り", lines: ["暗い夜にも　小さな灯り", "消えずに揺れる　あたたかさ", "あなたの笑顔も　誰かの灯り"] },
  { title: "川の流れ", lines: ["川は急がず　海へ行く", "遠回りでも　着く場所へ", "あなたの歩みも　そのままで"] },
  { title: "雪の朝", lines: ["真っ白な朝　足あとひとつ", "新しい一日が　始まる音", "今日はいいこと　ありそうだ"] },
  { title: "夏の夕立", lines: ["夕立のあと　虹が立つ", "濡れた心も　乾いていく", "笑顔の色は　七色だ"] },
  { title: "秋の実り", lines: ["実りの秋に　思うこと", "まいた種は　芽を出して", "やさしさもまた　実を結ぶ"] },
];

// FNV-1a over the seed string, finished with a splitmix-style avalanche so
// neighbouring dates / ids land far apart in each pool.
function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x21f0aaad);
  h ^= h >>> 15;
  h = Math.imul(h, 0xd35a2d97);
  h ^= h >>> 15;
  return h >>> 0;
}

function pick<T>(pool: readonly T[], seed: string): T {
  return pool[hashSeed(seed) % pool.length];
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Accepts "YYYY-MM-DD" (pass the JST calendar date) or a Date (read in UTC).
export function normalizeResultDate(date: string | Date): string {
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) throw new TypeError("result-extras: invalid date");
    return date.toISOString().slice(0, 10);
  }
  const trimmed = date.trim();
  if (!DATE_RE.test(trimmed)) throw new TypeError(`result-extras: date must be YYYY-MM-DD, got "${date}"`);
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== trimmed) {
    throw new TypeError(`result-extras: invalid calendar date "${date}"`);
  }
  return trimmed;
}

export function getResultExtras(fortuneId: string, date: string | Date): ResultExtras {
  const id = fortuneId.trim();
  if (!id) throw new TypeError("result-extras: fortuneId must not be empty");
  const day = normalizeResultDate(date);
  // Each category gets its own salt, so the five picks move independently
  // when the fortune or the day changes.
  const items = RESULT_EXTRA_KEYS.map((key) => {
    const entry = pick(RESULT_EXTRA_POOLS[key], `${id}|${day}|${key}`);
    return { key, label: RESULT_EXTRA_LABEL[key], value: entry.value, note: entry.note };
  });
  const poem = pick(RESULT_POEMS, `${id}|${day}|poem`);
  return { fortuneId: id, date: day, items, poem };
}
