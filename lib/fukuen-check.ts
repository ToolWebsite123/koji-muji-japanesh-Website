// /fukuen 振り返りチェック (Phase 5).
// Browser only: answers are never sent or saved. All text is original.
// No success percentages and no verdict: the result only helps the reader
// reflect on why they broke up, how much time has passed, and what they
// really want. Safety and the other person's stated boundary always win.

export type FukuenOption = { id: string; label: string };
export type FukuenQuestion = { id: string; text: string; options: FukuenOption[] };

export const FUKUEN_QUESTIONS: FukuenQuestion[] = [
  {
    id: "reason",
    text: "別れた理由は、どれに近いですか？",
    options: [
      { id: "clear", label: "すれ違いや価値観のちがいで、理由を言葉にできる" },
      { id: "unclear", label: "理由がまだ整理できていない" },
      { id: "unsafe", label: "怖い思いをした・支配や暴力があった" },
    ],
  },
  {
    id: "time",
    text: "別れてから、どのくらい時間がたちましたか？",
    options: [
      { id: "week", label: "1週間以内" },
      { id: "month", label: "1か月くらい" },
      { id: "long", label: "3か月以上" },
    ],
  },
  {
    id: "wish",
    text: "本当に望んでいるのは、どれに近いですか？",
    options: [
      { id: "rebuild", label: "もう一度、関係を築き直したい" },
      { id: "talk", label: "謝りたい・一度きちんと話し合いたい" },
      { id: "lonely", label: "寂しさが大きくて、そばにいてほしい" },
    ],
  },
  {
    id: "boundary",
    text: "相手の今の意思は、どれに近いですか？",
    options: [
      { id: "open", label: "連絡は取れていて、拒まれていない" },
      { id: "silent", label: "返信がない・様子がわからない" },
      { id: "closed", label: "「連絡しないで」と言われた・ブロックされた" },
    ],
  },
];

export type FukuenResult = {
  id: "safety" | "boundary" | "cooling" | "lonely" | "reflect";
  title: string;
  message: string;
  advice: string[];
  // はっきりモード: clearer, more direct wording of the same guidance.
  straightMessage: string;
  straightAdvice: string[];
};

const RESULTS: Record<FukuenResult["id"], FukuenResult> = {
  safety: {
    id: "safety",
    title: "復縁より、あなたの安全を一番に",
    message:
      "怖い思いをした関係や、支配・暴力があった場合は、復縁より安全を優先してください。あなたの安全と安心が、何よりも大切です。",
    advice: [
      "相手とふたりきりで会う約束はしないでください。",
      "信頼できる友だちや家族、身近な大人に、あったことを話してください。",
      "つらさが続くときは、困ったときの相談先も頼ってください。",
    ],
    straightMessage:
      "はっきり言います。怖い思いをした相手との復縁は考えないでください。寂しさや思い出より、あなたの安全が先です。",
    straightAdvice: [
      "連絡も、ふたりきりで会う約束もしないでください。",
      "今日のうちに、信頼できる大人ひとりに話してください。",
      "不安が強いときは、困ったときの相談先に連絡してください。",
    ],
  },
  boundary: {
    id: "boundary",
    title: "相手の意思を尊重して、連絡は控えましょう",
    message:
      "「連絡しないで」と言われたりブロックされたりしている間は、別のアカウントや友だち経由で連絡するのはやめましょう。相手の意思を尊重することが、あなたの心を守ることにもなります。",
    advice: [
      "送りたい言葉は下書きに書いて、送らずに置いておきましょう。",
      "相手のSNSから少し距離を置いて、自分の毎日を整えましょう。",
      "あなたの価値は、相手の答えでは決まりません。",
    ],
    straightMessage:
      "はっきり言います。今は連絡しないでください。ブロックや「連絡しないで」は、相手のはっきりした意思です。重ねる連絡は、ふたりの距離をさらに遠くします。",
    straightAdvice: [
      "別アカウントや友だち経由の連絡も、同じくやめてください。",
      "相手のSNSを見る時間を、今日から減らしましょう。",
      "気持ちは下書きに書いて終わりにし、送らないでください。",
    ],
  },
  cooling: {
    id: "cooling",
    title: "まずは気持ちが落ち着く時間を大切に",
    message:
      "別れてからまだ日が浅い時期は、気持ちが高ぶりやすく、判断も揺れやすいものです。連絡するかどうかを今日決めなくて大丈夫です。",
    advice: [
      "睡眠と食事を、できる範囲で大切にしてください。",
      "送りたい言葉は下書きに書いて、一晩置いて読み直しましょう。",
      "友だちや家族と過ごす時間を、少し増やしてみてください。",
    ],
    straightMessage:
      "はっきり言います。今すぐ連絡するのは待ってください。別れた直後の連絡は、気持ちが高ぶったままの言葉になりやすく、後悔につながります。",
    straightAdvice: [
      "少なくとも気持ちが落ち着くまでは、連絡を控えてください。",
      "送りたい文は下書きに書いて、一晩置いてから読み直してください。",
      "返事を待つ間、相手のSNSを何度も見ないようにしましょう。",
    ],
  },
  lonely: {
    id: "lonely",
    title: "寂しさと、復縁したい気持ちを分けてみましょう",
    message:
      "寂しさが大きいときは、「相手がほしい」のか「ひとりがつらい」のかが混ざりやすいものです。どちらも自然な気持ちで、責める必要はありません。",
    advice: [
      "友だちや家族、趣味など、心がほっとする時間を増やしてみましょう。",
      "相手の良いところだけでなく、つらかった場面も思い出してみてください。",
      "気持ちが落ち着いてから、もう一度このチェックをしてみましょう。",
    ],
    straightMessage:
      "はっきり言います。寂しさが理由の連絡は、相手にも自分にも負担になりやすいです。まず自分の毎日を満たしてから考えましょう。",
    straightAdvice: [
      "今日は連絡せず、誰かと話す・外に出るなど小さな予定を入れてください。",
      "「相手でなければいけない理由」を書き出してみてください。",
      "書き出せないときは、寂しさが大きいサインです。少し待ちましょう。",
    ],
  },
  reflect: {
    id: "reflect",
    title: "理由と望みが見えてきました。焦らず整えましょう",
    message:
      "別れた理由と、自分が本当に望むことが少し見えてきたようです。復縁できるかどうかは相手の意思にもよるので、結果を急がず、自分の毎日を大切にしながら考えましょう。",
    advice: [
      "同じすれ違いを繰り返さないために、変えたいことをひとつ言葉にしてみましょう。",
      "連絡する場合は、落ち着いた時間に短く、返事がなくても重ねないと決めておきましょう。",
      "相手に今の恋人がいる場合は、その関係を乱す連絡はやめましょう。",
    ],
    straightMessage:
      "はっきり言います。考える材料はそろってきました。あとは、同じ理由でまた別れないための変化を、言葉ではなく行動で示せるかが大切です。",
    straightAdvice: [
      "別れた理由に対して、自分が変えたことを具体的に言えるか確かめてください。",
      "連絡は一度だけ、短く。返事がなければ、それ以上重ねないでください。",
      "相手の答えがどうでも受け止められる日にだけ、連絡してください。",
    ],
  },
};

export function fukuenResult(answers: Record<string, string | null>): FukuenResult | null {
  for (const q of FUKUEN_QUESTIONS) {
    const v = answers[q.id];
    if (!v || !q.options.some((o) => o.id === v)) return null;
  }
  if (answers.reason === "unsafe") return RESULTS.safety;
  if (answers.boundary === "closed") return RESULTS.boundary;
  if (answers.time === "week" || answers.time === "month") return RESULTS.cooling;
  if (answers.wish === "lonely") return RESULTS.lonely;
  return RESULTS.reflect;
}
