// 恋愛タロット (PHASE 2, 2026-12-21): 22 major arcana only.
// Every meaning below is original writing for this site, warm and teen-safe;
// dark cards (死神・悪魔・塔) are worded gently as change / habit / surprise,
// never as fright. The draw runs entirely in the browser: nothing is sent
// to the server and nothing is stored.

export type TarotMotif =
  | "sun" | "moon" | "star" | "heart" | "flower" | "key" | "lantern"
  | "wheel" | "scale" | "bird" | "wave" | "leaf" | "crown" | "bell"
  | "ribbon" | "gate" | "spark" | "cup" | "path" | "egg" | "shell" | "feather";

export type TarotCard = {
  id: string;
  numeral: string;
  name: string;
  keyword: string;
  motif: TarotMotif;
  upright: string;
  reversed: string;
  action: string;
};

export const TAROT_CARDS: TarotCard[] = [
  { id: "fool", numeral: "0", name: "愚者", keyword: "はじまり・素直さ", motif: "feather",
    upright: "素直な気持ちが追い風になる日です。難しく考えすぎず、明るい挨拶や小さな一言から始めてみましょう。",
    reversed: "勢いだけで進むと、相手のペースを置いていってしまうかもしれません。今日は一呼吸おいてから言葉を選んでみてください。",
    action: "気になる人に、明るく短い挨拶をひとつ届ける" },
  { id: "magician", numeral: "I", name: "魔術師", keyword: "きっかけ・工夫", motif: "spark",
    upright: "自分からきっかけを作れる力がある日です。話題をひとつ用意して、自然な流れで話しかけてみましょう。",
    reversed: "頑張って演出しすぎると疲れてしまいます。飾らない自分のままでいるほうが、気持ちは伝わりやすくなります。",
    action: "話したい話題をひとつメモして、自然なタイミングを待つ" },
  { id: "high-priestess", numeral: "II", name: "女教皇", keyword: "直感・静かな観察", motif: "moon",
    upright: "静かに様子を見ることで、大切なサインに気づける日です。相手の言葉の奥にある気持ちを、ゆっくり受け取ってみましょう。",
    reversed: "考えすぎて動けなくなっているかもしれません。頭の中の想像と、実際に起きたことを分けて見てみてください。",
    action: "相手の言葉でうれしかったものをひとつ思い出す" },
  { id: "empress", numeral: "III", name: "女帝", keyword: "やさしさ・育てる", motif: "flower",
    upright: "やさしい気づかいが恋を育てる日です。相手の好きなものを覚えていたり、さりげなく声をかけたりすることが力になります。",
    reversed: "相手に尽くしすぎて、自分の気持ちが後回しになっていませんか。自分を大切にすることも恋の一部です。",
    action: "自分の好きなものをひとつ楽しんで、心を満たす" },
  { id: "emperor", numeral: "IV", name: "皇帝", keyword: "安定・約束", motif: "crown",
    upright: "落ち着いた態度が信頼につながる日です。約束を守る、小さなことを続ける、そんな安定感が魅力になります。",
    reversed: "自分の考えを押し通そうとすると、すれ違いのもとになります。相手の意見にも耳を傾けてみましょう。",
    action: "小さな約束をひとつ、きちんと守る" },
  { id: "hierophant", numeral: "V", name: "教皇", keyword: "相談・まじめさ", motif: "bell",
    upright: "まじめな向き合い方が好印象の日です。迷ったら信頼できる友達や先輩に相談してみるのも良い選択です。",
    reversed: "「こうあるべき」という考えに縛られていませんか。恋のかたちは人それぞれで大丈夫です。",
    action: "信頼できる人に、気持ちを少しだけ話してみる" },
  { id: "lovers", numeral: "VI", name: "恋人", keyword: "心のつながり・選択", motif: "heart",
    upright: "心が通い合いやすい日です。相手と過ごす時間を大切にし、素直な気持ちを言葉にしてみましょう。",
    reversed: "気持ちが揺れて、選ぶことに迷いが出やすい日です。焦らず、自分の本心が落ち着くのを待ってください。",
    action: "相手の良いところをひとつ、言葉にして伝える" },
  { id: "chariot", numeral: "VII", name: "戦車", keyword: "前進・勇気", motif: "path",
    upright: "勇気を出して一歩進める日です。誘う、話しかける、気持ちを伝える準備をするなど、前向きな行動が吉です。",
    reversed: "急ぎすぎると相手が驚いてしまうかもしれません。進む速さを相手に合わせることも大切です。",
    action: "小さな一歩をひとつ決めて、今日のうちに実行する" },
  { id: "strength", numeral: "VIII", name: "力", keyword: "穏やかな強さ・忍耐", motif: "leaf",
    upright: "穏やかで粘り強い気持ちが実を結ぶ日です。焦らず、やさしく関わり続けることが力になります。",
    reversed: "我慢しすぎて心が疲れていませんか。休むことも、恋を続けるための大切な力です。",
    action: "深呼吸して、自分のペースを整える時間を作る" },
  { id: "hermit", numeral: "IX", name: "隠者", keyword: "自分の時間・内省", motif: "lantern",
    upright: "自分の気持ちと向き合う時間が大切な日です。ひとりの時間に、本当はどうしたいのかを静かに考えてみましょう。",
    reversed: "考え込むあまり、相手との距離が開いてしまうかもしれません。短い連絡ひとつでもつながりは保てます。",
    action: "自分の気持ちをノートに三行だけ書いてみる" },
  { id: "wheel", numeral: "X", name: "運命の輪", keyword: "転機・めぐり合わせ", motif: "wheel",
    upright: "思わぬタイミングで良い流れが来やすい日です。偶然の出会いや再会を、素直に喜んで受け取ってみましょう。",
    reversed: "流れが止まっているように感じても、それは次の転機の前の静かな時間です。無理に動かそうとしなくて大丈夫です。",
    action: "いつもと違う道や場所を選んで、小さな変化を楽しむ" },
  { id: "justice", numeral: "XI", name: "正義", keyword: "公平・正直", motif: "scale",
    upright: "正直で公平な態度が信頼を深める日です。思っていることを、やさしく素直に伝えてみましょう。",
    reversed: "どちらか一方だけが我慢する関係になっていませんか。お互いの気持ちを同じくらい大切にしてください。",
    action: "自分の気持ちを、責めない言葉でひとつ伝える" },
  { id: "hanged-man", numeral: "XII", name: "吊るされた男", keyword: "待つ・見方を変える", motif: "ribbon",
    upright: "待つことで見えてくるものがある日です。相手の立場から物事を見てみると、新しい気づきがあるかもしれません。",
    reversed: "待ち続けても進まないと感じたら、関わり方を少し変えてみる時期かもしれません。自分の時間も大切にしてください。",
    action: "相手の立場で、今日の出来事を一度考えてみる" },
  { id: "death", numeral: "XIII", name: "死神", keyword: "区切り・新しい始まり", motif: "gate",
    upright: "古い考え方に区切りをつけて、新しい気持ちで進める日です。終わりは怖いものではなく、次の始まりの合図です。",
    reversed: "過去の出来事を引きずって、前に進みにくくなっていませんか。小さな区切りをひとつ作ってみましょう。",
    action: "机やスマホの中を少し整理して、気持ちにも区切りをつける" },
  { id: "temperance", numeral: "XIV", name: "節制", keyword: "バランス・穏やかさ", motif: "cup",
    upright: "穏やかなバランスが恋を長持ちさせる日です。連絡の頻度も気持ちの温度も、ちょうど良いところを探してみましょう。",
    reversed: "気持ちの温度差に戸惑う日かもしれません。相手のペースを責めず、自分の生活も楽しんでください。",
    action: "連絡を待つ時間に、自分の好きなことをひとつする" },
  { id: "devil", numeral: "XV", name: "悪魔", keyword: "執着に気づく・自由", motif: "key",
    upright: "相手のことばかり考えてしまう気持ちに気づける日です。気づけたこと自体が、自由になる第一歩です。",
    reversed: "執着が少しずつほどけて、心が軽くなっていく流れです。自分の世界を取り戻していきましょう。",
    action: "スマホを置いて、友達や家族との時間を楽しむ" },
  { id: "tower", numeral: "XVI", name: "塔", keyword: "気づき・立て直し", motif: "spark",
    upright: "思いがけない気づきがある日です。びっくりすることがあっても、それは関係を見直すきっかけとして受け取ってみてください。",
    reversed: "小さなすれ違いが積み重なっていませんか。早めに話し合うことで、大きな行き違いを防げます。",
    action: "気になっていることを、落ち着いた言葉で確認してみる" },
  { id: "star", numeral: "XVII", name: "星", keyword: "希望・願い", motif: "star",
    upright: "希望を持って進める日です。願いを言葉にしたり、未来の楽しい想像をしたりすることが心の力になります。",
    reversed: "自信が少し揺れている日かもしれません。あなたの魅力は、結果ひとつで決まるものではありません。",
    action: "叶えたい小さな願いをひとつ、言葉にしてみる" },
  { id: "moon-card", numeral: "XVIII", name: "月", keyword: "不安・想像", motif: "wave",
    upright: "不安や想像が膨らみやすい日です。事実と想像を分けて考えると、心が少し落ち着いてきます。",
    reversed: "もやもやが晴れて、物事が見えやすくなっていく流れです。焦らず確かめていきましょう。",
    action: "不安に思うことと、実際に起きたことを分けて書く" },
  { id: "sun", numeral: "XIX", name: "太陽", keyword: "明るさ・素直な喜び", motif: "sun",
    upright: "明るく素直な気持ちが伝わりやすい日です。笑顔や感謝の言葉が、相手との距離を縮めてくれます。",
    reversed: "元気が出にくい日でも大丈夫です。無理に明るく振る舞わず、休んでからまた笑えば良いのです。",
    action: "ありがとうをひとつ、声に出して伝える" },
  { id: "judgement", numeral: "XX", name: "審判", keyword: "再会・目覚め", motif: "bird",
    upright: "過去のつながりが新しい形で動き出す日です。久しぶりの連絡や、気持ちの目覚めを大切にしてみましょう。",
    reversed: "過去を振り返って後悔が浮かぶ日かもしれません。あの頃の自分も、今の自分も、どちらも大切な一部です。",
    action: "昔の良い思い出をひとつ思い出して、今に活かす" },
  { id: "world", numeral: "XXI", name: "世界", keyword: "完成・満たされる", motif: "egg",
    upright: "気持ちが満たされ、ひとつの区切りを迎える日です。今の関係や自分の成長を、素直に喜んでみましょう。",
    reversed: "あと少しで届きそうなのに、もどかしさを感じる日です。積み重ねてきたものは、確かに力になっています。",
    action: "ここまで頑張ってきた自分を、ひとつ褒める" },
];

export type DrawnCard = { card: TarotCard; reversed: boolean };

// Browser-only random draw: distinct cards, each upright or reversed.
// `random` is injectable for tests; the page passes Math.random.
export function drawTarot(count: 1 | 3, random: () => number = Math.random): DrawnCard[] {
  const pool = [...TAROT_CARDS];
  const drawn: DrawnCard[] = [];
  for (let i = 0; i < count; i++) {
    const index = Math.floor(random() * pool.length);
    const [card] = pool.splice(index, 1);
    drawn.push({ card, reversed: random() < 0.3 });
  }
  return drawn;
}

export const THREE_CARD_POSITIONS = [
  { id: "mood", label: "相手の今日の気分" },
  { id: "view", label: "あなたへの見え方" },
  { id: "step", label: "あなたの次の一歩" },
] as const;
