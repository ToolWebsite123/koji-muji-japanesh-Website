// All free tools, for the /tools hub (no login, nothing locked, all love-related)

export type ToolItem = { href: string; title: string; text: string; tag: string };

export const TOOLS: ToolItem[] = [
  { href: "/draw", title: "恋みくじ", text: "一日ひとつ。ことりが今日のあなたへの恋文を届けます。", tag: "毎日" },
  { href: "/aisho", title: "ふたり相性みくじ", text: "ふたりの名前で、今日の相性をみる恋みくじ。", tag: "ふたりで" },
  { href: "/signs", title: "脈ありサインチェック", text: "10の質問で、気になる人との恋の空気をチェック。", tag: "診断" },
  { href: "/signs/line", title: "脈あり LINEサイン", text: "返信の速さや既読スルーなど、LINEの10問チェック。", tag: "診断" },
  { href: "/signs/shokuba", title: "職場 脈ありサイン", text: "職場・バイト・部活の10問チェック。仕事の親切との違いも。", tag: "診断" },
  { href: "/love-type", title: "恋愛タイプ診断", text: "12の質問で、8つのことりタイプからあなたの恋のかたちを。", tag: "診断" },
  { href: "/love-type/aisho", title: "恋愛タイプ相性", text: "8タイプ全36ペアの相性一覧。同じタイプ同士も読めます。", tag: "診断" },
  { href: "/soulmate", title: "ソウルメイト診断", text: "ニックネームと誕生日で、ふたりのソウルメイト度を楽しく。", tag: "ふたりで" },
  { href: "/shinnen", title: "新年恋みくじ", text: "一年に一度。12か月の恋ごよみつきの特別な恋みくじ。", tag: "年に一度" },
  { href: "/season", title: "季節の恋みくじ", text: "さくら・七夕・ハロウィン・クリスマス・バレンタインだけの、特別なデザインの恋みくじ。", tag: "季節限定" },
  { href: "/print", title: "印刷できる恋みくじ", text: "文化祭やイベントに。10〜100枚をA4で印刷できます。", tag: "印刷" },
  { href: "/kataomoi", title: "片思い占い", text: "片思い中で引く恋みくじ。今日の言葉と次の一歩が届きます。", tag: "毎日" },
  { href: "/fukuen", title: "復縁占い", text: "復縁したいで引く恋みくじ。今日の言葉と次の一歩が届きます。", tag: "毎日" },
  { href: "/enkyori", title: "遠距離恋愛占い", text: "遠距離恋愛中で引く恋みくじ。会えない日の言葉と次の一歩が届きます。", tag: "毎日" },
  { href: "/ketsueki", title: "血液型相性", text: "ふたりの血液型を選ぶだけ。全10ペアの相性の読みもの。", tag: "診断" },
  { href: "/collection", title: "恋みくじ図鑑", text: "出会った恋みくじと、つづけて引いた日数を記録。", tag: "記録" },
  { href: "/words", title: "恋の言葉辞典", text: "片思い・脈あり・既読スルーなど、恋の言葉をやさしく解説。", tag: "読む" },
  { href: "/tarot", title: "恋愛タロット", text: "大アルカナ22枚。1枚引きと、相手の気持ちをみる3枚引き。", tag: "タロット" },
  { href: "/tanjoubi", title: "誕生日占い", text: "誕生日の月と日だけで、12星座の恋愛の傾向と相性表。", tag: "診断" },
  { href: "/omikuji-junban", title: "おみくじ順番", text: "大吉・吉・中吉・小吉・末吉の順番と意味、凶の結び方を解説。", tag: "読む" },
  { href: "/jinja", title: "縁結び神社", text: "恋愛おみくじが引ける神社と、参拝の作法を公式情報で紹介。", tag: "読む" },
  { href: "/seiza", title: "今日の星座恋愛運", text: "12星座の今日の恋愛運ランキング。毎日変わります。", tag: "毎日" },
  { href: "/aisho/gogyo", title: "五行相性", text: "生まれ年から見る五行の相性。目安として楽しめます。", tag: "診断" },
  { href: "/aisho/seimei", title: "姓名相性", text: "ふたりの名前の響きで見る相性。入力は端末の中だけ。", tag: "診断" },
  { href: "/aisho/kyusei", title: "九星相性", text: "生まれ年から見る九星気学の相性。", tag: "診断" },
  { href: "/aisho/suuhi", title: "数秘相性", text: "誕生日の数字で見る数秘術の相性。", tag: "診断" },
  { href: "/column", title: "恋のコラム", text: "バレンタイン・七夕・卒業など、季節の恋の読みもの。", tag: "読む" },
  { href: "/ema", title: "恋の絵馬", text: "願いごとを書いて飾る絵馬壁。確認後に公開されます。", tag: "記録" },
  { href: "/kotoba", title: "恋みくじの言葉", text: "すべての恋みくじの言葉を、運勢と恋の状況で探せます。", tag: "読む" },
];

// Hub sections for /tools: every tool appears in exactly one group
// (asserted in lib/tools.test.ts), so the H2 structure never drifts
// from the card list.
export const TOOL_GROUPS: { title: string; hrefs: string[] }[] = [
  { title: "今日引く恋みくじ", hrefs: ["/draw", "/kataomoi", "/fukuen", "/enkyori", "/seiza"] },
  { title: "ふたり・診断", hrefs: ["/aisho", "/signs", "/signs/line", "/signs/shokuba", "/love-type", "/love-type/aisho", "/soulmate", "/tarot", "/tanjoubi", "/ketsueki", "/aisho/gogyo", "/aisho/seimei", "/aisho/kyusei", "/aisho/suuhi"] },
  { title: "特別な日・印刷", hrefs: ["/shinnen", "/season", "/print"] },
  { title: "読む・記録", hrefs: ["/words", "/omikuji-junban", "/jinja", "/kotoba", "/collection", "/column", "/ema"] },
];
