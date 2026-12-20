// Worry-theme guidance pages: gentle, original reading for each love
// situation. Indexed as support/guide pages (own title/description/
// canonical, listed in lib/seo-pages.ts + sitemap) with a guide angle only:
// they never target the main tool keywords 片思い占い (/kataomoi) or
// 復縁占い (/fukuen) — those pages own those keywords (cannibalization
// rule) and the kataomoi/fukuen guides link to them prominently instead.
// No redirect: /worry/kataomoi and /worry/fukuen are still linked from
// KataomoiContent/FukuenContent and the worry index as reading guides.
// Each page also leads into the draw with that situation already chosen.

export type WorryTheme = {
  slug: string;
  statusId: string; // LOVE_STATUSES id preselected on /draw
  title: string;
  metaTitle: string;
  metaDescription: string;
  // Main tool page for the same situation, linked prominently (guide pages
  // support it, they do not compete with its keyword).
  mainPage?: { href: string; label: string; text: string };
  lead: string;
  feelings: string[];
  steps: string[];
  note: string;
  links: { href: string; label: string }[];
};

export const WORRY_THEMES: WorryTheme[] = [
  {
    slug: "kataomoi",
    statusId: "kataomoi",
    title: "片思い中のあなたへ",
    metaTitle: "片思い中のあなたへ｜恋の悩みに寄りそうガイド｜恋ことみくじ",
    metaDescription: "片思い中の気持ちに寄りそう読みものです。話せた日のうれしさ、相手の言葉を何度も考えてしまう夜に。小さな接点の増やし方など、やさしい小さな一歩をまとめました。占いではなく、気持ちを整えるためのガイドです。",
    mainPage: { href: "/kataomoi", label: "片思い占い", text: "占いで今日の言葉を受け取りたいときは、片思い占いのページへ。" },
    lead: "好きな人がいる毎日は、うれしいのに、ときどき胸がぎゅっとなります。相手の気持ちはまだ分からなくて当たり前。分からない時間も、あなたの恋の一部です。",
    feelings: [
      "話せた日は一日中うれしくて、話せなかった日は少し寂しい",
      "相手の言葉の意味を、何度も考えてしまう",
      "告白したい気持ちと、こわい気持ちが半分ずつある",
    ],
    steps: [
      "あいさつや短い会話など、小さな接点をひとつ増やしてみる",
      "相手の反応を一日で決めつけず、数日の流れで見る",
      "恋のことばかりにならないよう、自分の楽しみも大切にする",
    ],
    note: "片思いは、相手を好きでいるあなたの気持ちそのものが素敵なものです。結果を急がなくて大丈夫。",
    links: [
      { href: "/kataomoi", label: "片思い占い" },
      { href: "/signs", label: "脈ありサインチェック" },
      { href: "/words", label: "恋の言葉辞典" },
    ],
  },
  {
    slug: "henshin-machi",
    statusId: "henshin-machi",
    title: "返信待ちのあなたへ",
    metaTitle: "返信待ちのあなたへ｜既読スルーが不安な日のガイド｜恋ことみくじ",
    metaDescription: "返信待ち・既読スルーの時間がつらい日の読みものです。返信の速さと気持ちの大きさは同じではありません。スマホを置く工夫や追いメッセージで迷ったときの考え方をまとめました。",
    lead: "送ったメッセージに返事が来ない時間は、長く感じます。でも、返信の速さと気持ちの大きさは、必ずしも同じではありません。",
    feelings: [
      "通知が来るたびに、相手からかとドキッとする",
      "既読のまま止まっている画面を、何度も開いてしまう",
      "追いメッセージを送るか、送らないかで迷う",
    ],
    steps: [
      "スマホを置いて、お茶や散歩など別のことに少し集中する",
      "相手にも忙しい時間があると、ひと呼吸おいて考える",
      "送りたい言葉は下書きに書いて、明日の自分に判断をまかせる",
    ],
    note: "待つ時間に不安になるのは、それだけ大切に思っている証拠です。あなたの価値は返信の速さでは決まりません。",
    links: [
      { href: "/signs", label: "脈ありサインチェック" },
      { href: "/diary", label: "恋日記に気持ちを書く" },
    ],
  },
  {
    slug: "kokuhaku",
    statusId: "kokuhaku-mayoi",
    title: "告白しようか迷っているあなたへ",
    metaTitle: "告白しようか迷うあなたへ｜伝える前の気持ちガイド｜恋ことみくじ",
    metaDescription: "告白しようか迷っている気持ちに寄りそう読みものです。タイミングを考えすぎてしまう日、友だちのままでいる安心と進みたい気持ちの揺れに。短くて正直な一文の用意など、小さな一歩をまとめました。",
    lead: "伝えたい気持ちが育つほど、失うこわさも大きくなります。迷うのは弱さではなく、大切にしたい気持ちの表れです。",
    feelings: [
      "タイミングを考えすぎて、言い出せないまま日が過ぎる",
      "友だちのままでいる安心と、進みたい気持ちで揺れる",
      "相手の答えを想像して、うれしくなったり不安になったりする",
    ],
    steps: [
      "長い言葉より、短くて正直な一文を用意しておく",
      "相手が落ち着いて聞ける場所と時間をえらぶ",
      "答えがどうでも、伝えた自分を責めないと先に決めておく",
    ],
    note: "占いの結果で告白を決めなくて大丈夫。決めるのは、あなたの気持ちと相手との時間です。",
    links: [
      { href: "/calendar", label: "大安カレンダーを見る" },
      { href: "/signs", label: "脈ありサインチェック" },
    ],
  },
  {
    slug: "koukaichu",
    statusId: "koukaichu",
    title: "交際中のあなたへ",
    metaTitle: "交際中のあなたへ｜すれ違いに悩む日のガイド｜恋ことみくじ",
    metaDescription: "交際中の小さなすれ違いや連絡のペースに悩む日の読みものです。ドキドキが落ち着くのは安心が育っている合図でもあります。モヤモヤを小さくやさしく話す工夫をまとめました。",
    lead: "付き合ってからも、恋は少しずつ形を変えていきます。ドキドキが落ち着くのは、安心が育っている合図でもあります。",
    feelings: [
      "連絡の頻度や会う回数で、相手とペースが合わない気がする",
      "小さなすれ違いを、言い出せずにためてしまう",
      "前みたいにドキドキしない自分に、不安になる",
    ],
    steps: [
      "ありがとうやうれしかったことを、言葉にして伝える",
      "モヤモヤは大きくなる前に、小さくやさしく話す",
      "ふたりの時間と同じくらい、ひとりの時間も大切にする",
    ],
    note: "長く続く恋は、大きな出来事より日々の小さな思いやりで育ちます。",
    links: [
      { href: "/aisho", label: "ふたり相性みくじ" },
      { href: "/love-type", label: "恋愛タイプ診断" },
    ],
  },
  {
    slug: "shitsuren",
    statusId: "shitsuren",
    title: "失恋したばかりのあなたへ",
    metaTitle: "失恋したばかりのあなたへ｜心を休めるガイド｜恋ことみくじ",
    metaDescription: "失恋したばかりで胸が苦しい日の読みものです。泣きたい日は泣いて、休みたい日は休んでください。睡眠と食事、SNSとの距離の置き方など、心を休めるための小さな一歩をまとめました。",
    lead: "好きだった人を失う痛みは、すぐに消えなくて当たり前です。泣きたい日は泣いて、休みたい日は休んでください。",
    feelings: [
      "ふとした瞬間に思い出して、胸が苦しくなる",
      "SNSを見ては落ち込んでしまう",
      "自分に足りないものがあったのかと責めてしまう",
    ],
    steps: [
      "睡眠と食事だけは、できる範囲で大切にする",
      "思い出の品やSNSは、少し距離を置いてみる",
      "信頼できる友だちや家族に、気持ちを話してみる",
    ],
    note: "つらさが長く続いたり、眠れない・食べられない日が続いたりするときは、ひとりで抱えず、身近な大人や相談先に頼ってください。",
    links: [
      { href: "/fukuen", label: "復縁占い" },
      { href: "/diary", label: "恋日記に気持ちを書く" },
      { href: "/disclaimer", label: "困ったときの相談先" },
    ],
  },
  {
    slug: "fukuen",
    statusId: "fukuen",
    title: "復縁したいあなたへ",
    metaTitle: "復縁したいあなたへ｜気持ちを整理するガイド｜恋ことみくじ",
    metaDescription: "復縁したい気持ちと前に進みたい気持ちが両方ある日の読みものです。連絡したい衝動との付き合い方、相手の意思の尊重、毎日の土台の整え方など、気持ちを整理するためのガイドです。",
    mainPage: { href: "/fukuen", label: "復縁占い", text: "占いで今日の言葉を受け取りたいときは、復縁占いのページへ。" },
    lead: "別れた相手を思い出す日は、やり直したい気持ちと、前に進みたい気持ちが両方あって当たり前です。焦らず、自分の気持ちを整える時間も大切にしてください。",
    feelings: [
      "連絡したい気持ちと、迷惑かもしれない不安で揺れる",
      "相手のSNSや近況が気になって、見ては落ち込んでしまう",
      "もう一度やり直せるのか、占いで確かめたくなる",
    ],
    steps: [
      "送りたい言葉は下書きに書いて、一晩置いてから読み直す",
      "断られている・ブロックされているときは、連絡を重ねない",
      "睡眠と食事、自分の楽しみなど、毎日の土台を整える",
    ],
    note: "相手の意思を尊重することは、あなた自身を大切にすることでもあります。つらさが続くときは、身近な大人や相談先に頼ってください。",
    links: [
      { href: "/fukuen", label: "復縁占い" },
      { href: "/worry/shitsuren", label: "失恋したばかりのあなたへ" },
      { href: "/diary", label: "恋日記に気持ちを書く" },
    ],
  },
  {
    slug: "deai",
    statusId: "deai",
    title: "出会いがほしいあなたへ",
    metaTitle: "出会いがほしいあなたへ｜焦らない恋のガイド｜恋ことみくじ",
    metaDescription: "出会いがほしいけれど焦ってしまう日の読みものです。好きなことの集まりなど楽しめる場所の増やし方、あいさつから始める小さな声かけなど、あなたらしく過ごす毎日のヒントをまとめました。",
    lead: "素敵な出会いを願う気持ちは、自然なものです。焦らなくても、あなたの毎日のなかに出会いの種はあります。",
    feelings: [
      "周りが恋をしているのを見て、少し焦ってしまう",
      "新しい場所に行くのは、ちょっと勇気がいる",
      "自分に合う人がいるのか、不安になる",
    ],
    steps: [
      "好きなことの集まりや習いごとなど、楽しめる場所をひとつ増やす",
      "あいさつと笑顔など、小さな声かけから始める",
      "出会いを探す日も、自分の時間を楽しむ日も、どちらも大切にする",
    ],
    note: "出会いは、無理に探すより、あなたらしく過ごす毎日のなかで近づいてくることが多いものです。",
    links: [
      { href: "/love-type", label: "恋愛タイプ診断" },
      { href: "/tools", label: "占い・診断いちらん" },
    ],
  },
];

export function getWorryTheme(slug: string): WorryTheme | null {
  return WORRY_THEMES.find((t) => t.slug === slug) ?? null;
}
