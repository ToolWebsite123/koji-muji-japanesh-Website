// 誕生日占い (/tanjoubi) data, written 2026-12-21 (PHASE 3).
// Month + day only (no year, never sent anywhere). The result is fully
// deterministic: the same birthday always gives the same sign, tendency
// and advice. All sign texts are original writing for this site; they are
// a gentle guide for fun, not a claim about anyone's real character.

export type Element = "fire" | "earth" | "air" | "water";

export type StarSign = {
  id: string;
  name: string;
  symbol: string;
  element: Element;
  elementName: string;
  // Inclusive [month, day] start and end of the sign's date range.
  from: [number, number];
  to: [number, number];
  dates: string;
  keyword: string;
  tendency: string;
  strength: string;
  caution: string;
  advice: string;
  luckyAction: string;
};

export const STAR_SIGNS: StarSign[] = [
  {
    id: "aries", name: "牡羊座", symbol: "♈", element: "fire", elementName: "火",
    from: [3, 21], to: [4, 19], dates: "3月21日〜4月19日", keyword: "まっすぐな一歩",
    tendency: "好きな気持ちがはっきりしていて、思ったらすぐ行動したくなるタイプです。駆け引きよりも素直な言葉が似合い、相手にもその真っ直ぐさが伝わりやすい恋をします。",
    strength: "明るさと行動力で、場の空気を軽くできます。",
    caution: "急ぎすぎると相手のペースを置いていってしまうことがあります。",
    advice: "気持ちを伝える前に、相手の予定や気分をひと呼吸だけ確かめてみましょう。急がない優しさが、あなたの真っ直ぐさをいちばん輝かせます。",
    luckyAction: "気になる人に、短く明るいあいさつをひとつ送る",
  },
  {
    id: "taurus", name: "牡牛座", symbol: "♉", element: "earth", elementName: "地",
    from: [4, 20], to: [5, 20], dates: "4月20日〜5月20日", keyword: "ゆっくり育てる安心",
    tendency: "一度好きになると大切に守り抜く、誠実で落ち着いた恋をします。派手な演出より、一緒に過ごす穏やかな時間や、約束を守る姿勢で信頼を積み重ねます。",
    strength: "変わらない態度が、相手に安心感を与えます。",
    caution: "変化が苦手で、気持ちを言葉にするのが遅れがちです。",
    advice: "「ありがとう」や「うれしい」を、その日のうちに言葉にしてみましょう。小さな一言が、あなたの誠実さを相手に届けます。",
    luckyAction: "好きな飲み物をゆっくり味わいながら、今日のうれしかったことを思い出す",
  },
  {
    id: "gemini", name: "双子座", symbol: "♊", element: "air", elementName: "風",
    from: [5, 21], to: [6, 21], dates: "5月21日〜6月21日", keyword: "言葉でつながる好奇心",
    tendency: "会話が弾む相手に心が動く、好奇心いっぱいの恋をします。新しい話題や楽しい発見を共有できることが、あなたにとって何よりのときめきです。",
    strength: "軽やかな言葉で、相手の緊張をほどけます。",
    caution: "興味が移りやすく、大切な約束が後回しになることがあります。",
    advice: "楽しい会話の中に、相手の話を最後まで聞く時間をひとつ作りましょう。聞く姿勢が、あなたの言葉をもっと魅力的にします。",
    luckyAction: "気になる人の好きなものを、ひとつだけ質問してみる",
  },
  {
    id: "cancer", name: "蟹座", symbol: "♋", element: "water", elementName: "水",
    from: [6, 22], to: [7, 22], dates: "6月22日〜7月22日", keyword: "そっと寄りそう優しさ",
    tendency: "相手の気持ちの変化に敏感で、そっと寄りそう優しい恋をします。大切な人を守りたい気持ちが強く、安心できる関係の中でいちばん自分らしくいられます。",
    strength: "相手の小さな変化に気づく、細やかな気配りができます。",
    caution: "不安になると、気持ちを内にため込んでしまうことがあります。",
    advice: "不安な日は、信頼できる人に少しだけ話してみましょう。気持ちを分け合うことは、弱さではなく優しさの形です。",
    luckyAction: "大切な人に「今日もおつかれさま」と一言送る",
  },
  {
    id: "leo", name: "獅子座", symbol: "♌", element: "fire", elementName: "火",
    from: [7, 23], to: [8, 22], dates: "7月23日〜8月22日", keyword: "堂々と輝く温かさ",
    tendency: "好きな人の前では堂々と輝き、相手を楽しませたい気持ちが強い恋をします。褒め言葉やサプライズで場を明るくするのが得意です。",
    strength: "前向きな存在感で、相手に自信を与えられます。",
    caution: "注目されたい気持ちが強くなると、相手の話を聞く余裕が減ることがあります。",
    advice: "相手の良いところを具体的にひとつ褒めてみましょう。褒める側に回ることで、あなたの温かさがいっそう伝わります。",
    luckyAction: "鏡の前で笑顔を作ってから、一日を始める",
  },
  {
    id: "virgo", name: "乙女座", symbol: "♍", element: "earth", elementName: "地",
    from: [8, 23], to: [9, 22], dates: "8月23日〜9月22日", keyword: "丁寧に整える思いやり",
    tendency: "相手のために丁寧に準備し、細部まで気を配る恋をします。派手さよりも、約束を守り、困ったときに手を差し伸べる誠実さで信頼されます。",
    strength: "細やかな配慮で、相手の日常をそっと支えられます。",
    caution: "完璧を求めすぎて、自分にも相手にも厳しくなることがあります。",
    advice: "うまくいかない日は「今日はここまでで大丈夫」と自分に声をかけてあげましょう。ゆるめる勇気が、恋にも余白を作ります。",
    luckyAction: "身の回りをひとつだけ整えて、気持ちもすっきりさせる",
  },
  {
    id: "libra", name: "天秤座", symbol: "♎", element: "air", elementName: "風",
    from: [9, 23], to: [10, 23], dates: "9月23日〜10月23日", keyword: "バランスの取れた美しさ",
    tendency: "相手とのバランスを大切にし、穏やかで心地よい関係を作る恋をします。美しいものや楽しい時間を共有することに喜びを感じます。",
    strength: "公平で柔らかい態度が、相手を安心させます。",
    caution: "相手に合わせすぎて、自分の希望を言えなくなることがあります。",
    advice: "小さなことから「わたしはこれがいい」と伝えてみましょう。自分の気持ちを出すことが、対等な関係への一歩です。",
    luckyAction: "好きな色のものを身につけて出かける",
  },
  {
    id: "scorpio", name: "蠍座", symbol: "♏", element: "water", elementName: "水",
    from: [10, 24], to: [11, 22], dates: "10月24日〜11月22日", keyword: "深く信じる一途さ",
    tendency: "一度心を決めると深く一途に想う、情熱的な恋をします。表面的な付き合いより、心の奥でつながれる関係を大切にします。",
    strength: "相手を信じ抜く強さと、集中力があります。",
    caution: "気持ちが強くなりすぎると、不安や嫉妬に心が揺れることがあります。",
    advice: "不安になったら、事実と想像を分けて書き出してみましょう。冷静な整理が、あなたの深い愛情を守ってくれます。",
    luckyAction: "好きな曲を一曲、最後までじっくり聴く",
  },
  {
    id: "sagittarius", name: "射手座", symbol: "♐", element: "fire", elementName: "火",
    from: [11, 23], to: [12, 21], dates: "11月23日〜12月21日", keyword: "自由に広がる冒険心",
    tendency: "自由で前向き、相手と一緒に新しい世界を見たい恋をします。束縛のない明るい関係の中で、いちばん魅力が発揮されます。",
    strength: "楽観的な言葉で、相手の背中を押せます。",
    caution: "自由を大切にするあまり、約束や連絡がおろそかになることがあります。",
    advice: "楽しい予定の前に、相手との約束をひとつ確認しましょう。小さな約束を守ることが、自由な恋の土台になります。",
    luckyAction: "行ったことのない道を少しだけ歩いてみる",
  },
  {
    id: "capricorn", name: "山羊座", symbol: "♑", element: "earth", elementName: "地",
    from: [12, 22], to: [1, 19], dates: "12月22日〜1月19日", keyword: "着実に積み上げる信頼",
    tendency: "真面目で責任感が強く、将来を見据えた着実な恋をします。言葉より行動で気持ちを示すため、時間をかけて深い信頼を築きます。",
    strength: "約束を守る姿勢が、相手の大きな安心につながります。",
    caution: "気持ちを言葉にするのが苦手で、冷たく見られてしまうことがあります。",
    advice: "行動に加えて、短い言葉でも気持ちを添えてみましょう。「一緒にいると落ち着く」の一言が、相手の心に長く残ります。",
    luckyAction: "今日やることをひとつ決めて、最後までやり切る",
  },
  {
    id: "aquarius", name: "水瓶座", symbol: "♒", element: "air", elementName: "風",
    from: [1, 20], to: [2, 18], dates: "1月20日〜2月18日", keyword: "自由な発想と対等さ",
    tendency: "友達のような対等さと、自由な発想を大切にする恋をします。型にはまらない関係の中で、相手の個性も自分の個性も尊重できます。",
    strength: "偏見のない視点で、相手をそのまま受け止められます。",
    caution: "距離を取りすぎて、相手に寂しさを感じさせることがあります。",
    advice: "ときどき自分から連絡してみましょう。さりげない一言が、あなたの優しさを相手に伝えます。",
    luckyAction: "新しい話題をひとつ調べて、誰かと共有する",
  },
  {
    id: "pisces", name: "魚座", symbol: "♓", element: "water", elementName: "水",
    from: [2, 19], to: [3, 20], dates: "2月19日〜3月20日", keyword: "夢みるような共感力",
    tendency: "相手の気持ちに深く共感し、夢みるような優しい恋をします。想像力が豊かで、相手の喜びも悲しみも自分のことのように感じます。",
    strength: "包み込むような共感力で、相手の心を和らげます。",
    caution: "相手に合わせすぎて、自分の気持ちを見失うことがあります。",
    advice: "一日の終わりに、自分の気持ちを一行だけ書き留めてみましょう。自分を大切にすることが、優しい恋の始まりです。",
    luckyAction: "空を見上げて、ゆっくり深呼吸をする",
  },
];

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isValidBirthday(month: number, day: number): boolean {
  return (
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= DAYS_IN_MONTH[month - 1]
  );
}

function md(month: number, day: number): number {
  return month * 100 + day;
}

export function signForBirthday(month: number, day: number): StarSign | null {
  if (!isValidBirthday(month, day)) return null;
  const value = md(month, day);
  for (const sign of STAR_SIGNS) {
    const from = md(sign.from[0], sign.from[1]);
    const to = md(sign.to[0], sign.to[1]);
    // Capricorn wraps over the new year.
    if (from <= to ? value >= from && value <= to : value >= from || value <= to) {
      return sign;
    }
  }
  return null;
}

// Element compatibility as a gentle guide: same element ◎, the classic
// friendly pairs (fire-air, earth-water) ○, everything else △ (a chance
// to learn from each other, never a bad verdict).
export function compatibilityMark(a: StarSign, b: StarSign): "◎" | "○" | "△" {
  if (a.element === b.element) return "◎";
  const pair = [a.element, b.element].sort().join("-");
  if (pair === "air-fire" || pair === "earth-water") return "○";
  return "△";
}
