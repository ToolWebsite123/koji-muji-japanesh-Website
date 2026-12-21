// /kataomoi 「諦めるべき？」セルフチェック (Phase 5).
// Browser only: answers are never sent or saved. All text is original.
// The result is a gentle reflection aid, never a verdict: it never tells
// the reader to give up, and a clear refusal / block is always respected.

export type KataomoiOption = { label: string; weight: 0 | 1 | 2; boundary?: boolean };
export type KataomoiQuestion = { id: string; text: string; options: KataomoiOption[] };

export const KATAOMOI_QUESTIONS: KataomoiQuestion[] = [
  {
    id: "feeling",
    text: "相手と話したあと、どんな気持ちになることが多いですか？",
    options: [
      { label: "うれしくて、元気が出る", weight: 0 },
      { label: "ドキドキして、少し落ち着かない", weight: 1 },
      { label: "落ち込んで、眠れない日もある", weight: 2 },
    ],
  },
  {
    id: "balance",
    text: "会話や連絡のバランスは、どちらに近いですか？",
    options: [
      { label: "両方から自然に話しかけ合っている", weight: 0 },
      { label: "ほぼ自分から話しかけている", weight: 1 },
      { label: "返信がなく、追いかけることが多い", weight: 2 },
    ],
  },
  {
    id: "attitude",
    text: "相手の態度は、どれに近いですか？",
    options: [
      { label: "変わらず、やさしく接してくれる", weight: 0 },
      { label: "よくわからなくて、様子を見ている", weight: 1 },
      { label: "断られた・避けられている・ブロックされた", weight: 2, boundary: true },
    ],
  },
  {
    id: "life",
    text: "自分の毎日は、どうですか？",
    options: [
      { label: "勉強や趣味も楽しめている", weight: 0 },
      { label: "少し手につかない日がある", weight: 1 },
      { label: "食事や睡眠に影響が出ている", weight: 2 },
    ],
  },
  {
    id: "wish",
    text: "今の気持ちに一番近いのは、どれですか？",
    options: [
      { label: "ゆっくり仲良くなっていきたい", weight: 0 },
      { label: "もう少し様子を見たい", weight: 1 },
      { label: "つらさが大きくて、休みたい", weight: 2 },
    ],
  },
];

export type KataomoiResult = {
  id: "warm" | "mixed" | "rest" | "boundary";
  title: string;
  message: string;
  advice: string[];
};

const RESULTS: Record<KataomoiResult["id"], KataomoiResult> = {
  warm: {
    id: "warm",
    title: "今の気持ちを大切にしながら、ゆっくりで大丈夫",
    message:
      "相手との時間で元気が出て、自分の毎日も楽しめているなら、急いで結論を出さなくて大丈夫です。好きな気持ちそのものは、あなたの大切な一部です。",
    advice: [
      "あいさつや短い会話など、小さな接点をゆっくり重ねてみましょう。",
      "相手の返事を待つ時間は、自分の好きなことにも使ってみてください。",
      "気持ちがつらくなった日は、無理に前向きにならなくて大丈夫です。",
    ],
  },
  mixed: {
    id: "mixed",
    title: "少し距離を置いて、自分の時間を増やす時期かもしれません",
    message:
      "好きな気持ちと、しんどさが半分ずつある時期かもしれません。諦めるか続けるかを今日決めなくて大丈夫です。まず自分の心に余白を取り戻しましょう。",
    advice: [
      "連絡やSNSを見る回数を少し減らして、気持ちの変化を眺めてみましょう。",
      "友だちや家族、趣味など、恋以外の楽しい時間をひとつ増やしてみてください。",
      "数週間たってもつらさが強いときは、信頼できる人に話してみましょう。",
    ],
  },
  rest: {
    id: "rest",
    title: "自分を守るために、一歩引いて休む選択も大切です",
    message:
      "今は恋をがんばることより、あなたの心と体をいたわることが先かもしれません。距離を置くことは、負けでも逃げでもありません。自分の毎日を取り戻すための、やさしい選択です。",
    advice: [
      "睡眠と食事を、できる範囲で大切にしてください。",
      "相手のSNSから少し離れて、落ち着く時間を増やしましょう。",
      "つらさが続くときは、ひとりで抱えず、信頼できる友だちや家族、身近な大人に話してください。",
    ],
  },
  boundary: {
    id: "boundary",
    title: "相手の意思を尊重して、あなたの心を守りましょう",
    message:
      "断られたりブロックされたりしたときは、別のアカウントや友だち経由で連絡するのはやめましょう。それは相手の意思を尊重することでもあり、あなた自身の心を守ることでもあります。あなたの価値は、相手の答えでは決まりません。",
    advice: [
      "追加の連絡や、相手の様子を探ることは控えましょう。",
      "気持ちをノートや下書きに書いて、送らずに置いておくのもひとつの方法です。",
      "つらさが長く続くときは、信頼できる友だちや家族、身近な大人に話してください。",
    ],
  },
};

export function kataomoiResult(answers: (number | null)[]): KataomoiResult | null {
  if (answers.length !== KATAOMOI_QUESTIONS.length || answers.some((a) => a === null)) return null;
  let total = 0;
  let boundary = false;
  for (let i = 0; i < KATAOMOI_QUESTIONS.length; i++) {
    const opt = KATAOMOI_QUESTIONS[i].options[answers[i] as number];
    if (!opt) return null;
    total += opt.weight;
    if (opt.boundary) boundary = true;
  }
  if (boundary) return RESULTS.boundary;
  if (total <= 3) return RESULTS.warm;
  if (total <= 6) return RESULTS.mixed;
  return RESULTS.rest;
}
