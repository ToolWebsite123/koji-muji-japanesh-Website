// Worry-theme guidance pages: gentle, original reading for each love
// situation, linked from inside the site only. They are deliberately NOT
// in lib/seo-pages.ts / the sitemap yet (owner deferred SEO work), and each
// page leads into the draw with that situation already chosen.

export type WorryTheme = {
  slug: string;
  statusId: string; // LOVE_STATUSES id preselected on /draw
  title: string;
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
