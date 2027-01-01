// 血液型相性 (Phase A): original, gentle readings for the 10 unordered
// blood-type pairs. Entertainment only — blood type does not decide
// personality or compatibility, and the page says so plainly.
// Browser-safe: the choice never leaves the device.

export const BLOOD_TYPES = ["A", "B", "O", "AB"] as const;
export type BloodType = (typeof BLOOD_TYPES)[number];

export type KetsuekiResult = {
  pair: string; // "A-B" (order-normalized)
  mark: "◎" | "○" | "△";
  title: string;
  text: string;
  tip: string;
};

const RESULTS: KetsuekiResult[] = [
  { pair: "A-A", mark: "○", title: "まじめ同士の安心ペア", text: "約束を大切にするふたり。計画を立てて会う日を決めると安心できます。気を使いすぎて本音を飲み込まないよう、小さな希望は言葉にしてみましょう。", tip: "「実はこうしたい」をひとつ伝えてみる" },
  { pair: "A-B", mark: "△", title: "ちがうから楽しいペア", text: "きちんとしたい気持ちと、自由に楽しみたい気持ち。ちがいを直そうとせず、お互いのペースを面白がれると、毎日が新鮮になります。", tip: "相手の自由な提案に一度のってみる" },
  { pair: "A-O", mark: "◎", title: "支え合えるあたたかいペア", text: "細やかな気づかいと、おおらかな受け止め方が合います。困ったときに頼り合える関係になりやすい組み合わせです。", tip: "ありがとうを言葉にして伝える" },
  { pair: "A-AB", mark: "○", title: "静かに分かり合えるペア", text: "落ち着いた会話が得意なふたり。考えすぎてしまう日は、結論を急がず一緒にぼんやりする時間も大切にしましょう。", tip: "答えを出さない会話の時間を楽しむ" },
  { pair: "B-B", mark: "○", title: "自由で笑いの多いペア", text: "思いつきで楽しめるふたり。約束の時間だけは守るなど、小さなルールを決めると、自由さがもっと心地よくなります。", tip: "待ち合わせの約束だけはきっちり守る" },
  { pair: "B-O", mark: "◎", title: "にぎやかで明るいペア", text: "楽しむことが上手なふたり。一緒に笑える時間が多く、周りも明るくなります。相手の話を最後まで聞く余裕を持つと、信頼が深まります。", tip: "相手の話をさえぎらずに聞いてみる" },
  { pair: "B-AB", mark: "○", title: "マイペース同士のペア", text: "お互いの世界を尊重できるふたり。連絡が少なくても平気な分、大切なことは言葉で確かめ合うと安心できます。", tip: "大事な予定は早めに共有する" },
  { pair: "O-O", mark: "○", title: "まっすぐで頼れるペア", text: "気持ちをまっすぐ伝え合えるふたり。意見がぶつかったときは、勝ち負けではなく、ふたりの答えを探す姿勢が鍵になります。", tip: "意見がちがう日は、まず相手の理由を聞く" },
  { pair: "O-AB", mark: "△", title: "刺激し合えるペア", text: "まっすぐな気持ちと、独特な視点。考え方のちがいが面白さになる一方、すれ違いも起きやすいので、気持ちは短く言葉にしましょう。", tip: "思ったことはその日のうちに短く伝える" },
  { pair: "AB-AB", mark: "○", title: "不思議と分かり合えるペア", text: "言葉にしなくても通じる瞬間が多いふたり。分かったつもりで済ませず、ときどき気持ちを確かめ合うと、関係が長続きします。", tip: "「今どう思ってる？」と聞いてみる" },
];

export function ketsuekiPair(a: BloodType, b: BloodType): string {
  return BLOOD_TYPES.indexOf(a) <= BLOOD_TYPES.indexOf(b) ? `${a}-${b}` : `${b}-${a}`;
}

export function ketsuekiResult(a: BloodType, b: BloodType): KetsuekiResult {
  const pair = ketsuekiPair(a, b);
  const found = RESULTS.find((r) => r.pair === pair);
  if (!found) throw new Error(`unknown blood pair ${pair}`);
  return found;
}

export const KETSUEKI_RESULTS = RESULTS;
