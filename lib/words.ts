// 恋の言葉辞典 (Step 9). Short, original explanations of words people meet in love
// and in 恋みくじ. Static: built into the page, no server or AI.

export type WordCategory = "feeling" | "situation" | "message" | "omikuji";

export const WORD_CATEGORIES: { id: WordCategory; label: string }[] = [
  { id: "feeling", label: "気持ち" },
  { id: "situation", label: "恋の状況" },
  { id: "message", label: "連絡・SNS" },
  { id: "omikuji", label: "おみくじ・暦" },
];

export type LoveWord = {
  id: string; // anchor id (#id)
  word: string;
  yomi: string; // reading in hiragana
  category: WordCategory;
  meaning: string;
  hint: string; // a gentle tip from 恋ことみくじ
  link?: { href: string; label: string };
};

export const LOVE_WORDS: LoveWord[] = [
  // 気持ち
  { id: "hitomebore", word: "一目ぼれ", yomi: "ひとめぼれ", category: "feeling", meaning: "はじめて会った瞬間に、相手のことを好きになってしまうこと。", hint: "見た目から始まった恋も、話すうちに中身を好きになれたら、もっと深い恋になります。" },
  { id: "munekyun", word: "胸キュン", yomi: "むねきゅん", category: "feeling", meaning: "相手の言葉やしぐさに、胸がきゅっとしめつけられるようにときめくこと。", hint: "どんな場面で胸キュンしたかを覚えておくと、自分の好きなタイプが見えてきます。" },
  { id: "tokimeki", word: "ときめき", yomi: "ときめき", category: "feeling", meaning: "期待やよろこびで、心がわくわくと高なる気持ち。", hint: "長くつきあうとときめきは落ち着きますが、それは安心に変わったしるしでもあります。" },
  { id: "setsunai", word: "せつない", yomi: "せつない", category: "feeling", meaning: "好きな気持ちがあるのに思うようにいかず、胸がしめつけられるような気持ち。", hint: "せつない気持ちは、それだけ本気で誰かを想っている証。自分をたくさんいたわってね。" },
  { id: "yakimochi", word: "やきもち", yomi: "やきもち", category: "feeling", meaning: "好きな人がほかの人と仲よくしているのを見て、くやしくなったり不安になったりする気持ち。", hint: "やきもちは自然な気持ち。責める言葉ではなく「少しさびしかった」と伝えると角が立ちません。" },
  { id: "miren", word: "未練", yomi: "みれん", category: "feeling", meaning: "終わった恋や別れた相手のことを、まだあきらめきれずに心に残っている気持ち。", hint: "未練は、それだけ大切だった証。無理に消さず、時間にまかせても大丈夫です。" },
  { id: "honki", word: "本気", yomi: "ほんき", category: "feeling", meaning: "遊びや軽い気持ちではなく、心から真剣に相手を想っていること。", hint: "本気の気持ちは、大きな言葉より、小さな行動の積み重ねで伝わります。" },
  // 恋の状況
  { id: "kataomoi", word: "片思い", yomi: "かたおもい", category: "situation", meaning: "自分だけが相手を好きで、相手の気持ちはまだわからない、または自分に向いていない状態。", hint: "片思いの時間は、自分を知る時間でもあります。小さなあいさつから始めてみて。", link: { href: "/draw", label: "今日の恋みくじをひく" } },
  { id: "ryouomoi", word: "両思い", yomi: "りょうおもい", category: "situation", meaning: "おたがいに相手のことを好きでいる状態。", hint: "両思いでも、気持ちは言葉にしないと伝わりにくいもの。「うれしい」を大切に。" },
  { id: "myakuari", word: "脈あり", yomi: "みゃくあり", category: "situation", meaning: "相手にも自分への好意がありそうな、恋が実る見こみがある状態。反対は「脈なし」。", hint: "サインはあくまで目安。決めつけずに、相手とのやりとりを楽しんで。", link: { href: "/signs", label: "脈ありサインチェック" } },
  { id: "tomodachi-ijou", word: "友達以上恋人未満", yomi: "ともだちいじょうこいびとみまん", category: "situation", meaning: "ただの友だちより親しいけれど、つきあってはいない、あいまいな関係。", hint: "居心地のいい関係を大切にしながら、ふたりで話す時間を少しずつふやしてみて。" },
  { id: "kokuhaku", word: "告白", yomi: "こくはく", category: "situation", meaning: "好きな気持ちを、相手に言葉で伝えること。", hint: "飾らない短い言葉のほうが、まっすぐ届きます。相手が落ち着いて聞ける時を選んで。" },
  { id: "kakehiki", word: "駆け引き", yomi: "かけひき", category: "situation", meaning: "相手の気を引くために、わざと連絡をおくらせたり、そっけなくしたりすること。", hint: "駆け引きより素直さのほうが、長く続く関係をつくってくれます。" },
  { id: "manneri", word: "マンネリ", yomi: "まんねり", category: "situation", meaning: "つきあいが長くなり、毎日が同じことのくり返しのように感じて、新鮮さがうすれること。", hint: "いつもとちがうことをふたりで一つ試すだけで、空気が変わります。" },
  { id: "enkyori", word: "遠距離恋愛", yomi: "えんきょりれんあい", category: "situation", meaning: "住んでいる場所が遠く離れていて、なかなか会えない恋愛。略して「遠恋」とも。", hint: "会えない時間は、言葉と信頼で埋められます。次に会う日を一緒に楽しみにしよう。" },
  { id: "shitsuren", word: "失恋", yomi: "しつれん", category: "situation", meaning: "好きな気持ちが届かなかったり、恋が終わってしまったりすること。", hint: "泣いてもいい、休んでもいい。心はちゃんと、少しずつ回復していきます。" },
  { id: "fukuen", word: "復縁", yomi: "ふくえん", category: "situation", meaning: "一度別れた相手と、もう一度恋人の関係にもどること。", hint: "あせらず、まずは今の自分を大切に。自然な会話からゆっくりと。" },
  { id: "aisho", word: "相性", yomi: "あいしょう", category: "situation", meaning: "性格や考え方がおたがいに合うかどうか。", hint: "相性は決まっているものではなく、ふたりで育てていけるものです。", link: { href: "/aisho", label: "ふたり相性みくじ" } },
  // 連絡・SNS
  { id: "kidoku-through", word: "既読スルー", yomi: "きどくするー", category: "message", meaning: "メッセージを読んだ表示（既読）がついているのに、返事が来ないこと。", hint: "忙しいだけのことも多いもの。続けて送らず、少し時間をおいてみて。" },
  { id: "midoku-through", word: "未読スルー", yomi: "みどくするー", category: "message", meaning: "メッセージが読まれないまま（未読のまま）、しばらく返事がないこと。", hint: "悪い想像はいったんお休み。読まれる日を待ちながら、自分の時間を楽しもう。" },
  { id: "sokuresu", word: "即レス", yomi: "そくれす", category: "message", meaning: "メッセージにすぐ返事をすること。「即レスポンス」の略。", hint: "返事の速さより、言葉のあたたかさのほうがずっと大切です。" },
  { id: "tsuuwa", word: "寝落ち通話", yomi: "ねおちつうわ", category: "message", meaning: "電話をつないだまま、どちらかが眠ってしまうまで話すこと。", hint: "楽しい時間ですが、次の日にひびかないよう、睡眠も大切にしてね。" },
  { id: "dm", word: "DM", yomi: "でぃーえむ", category: "message", meaning: "SNSで、ほかの人に見えない形で相手に直接送るメッセージ。", hint: "ネットで知り合った人には、個人情報を送らないよう気をつけて。" },
  { id: "sns-check", word: "SNSチェック", yomi: "えすえぬえすちぇっく", category: "message", meaning: "好きな人や元恋人のSNSを、何度も見て様子を確かめること。", hint: "見るほど不安になる日は、アプリを閉じて自分の時間を大切にしよう。" },
  // おみくじ・暦
  { id: "omikuji", word: "おみくじ", yomi: "おみくじ", category: "omikuji", meaning: "神社やお寺で引く、運勢やことばが書かれた紙。その日の心の持ち方のヒントとして楽しまれてきた。", hint: "恋ことみくじは、毎日の恋をやさしく応援するためのおみくじです。", link: { href: "/about-mikuji", label: "恋みくじのしくみ" } },
  { id: "daikichi", word: "大吉", yomi: "だいきち", category: "omikuji", meaning: "おみくじで、とてもよい運勢をあらわすことば。", hint: "大吉の日は、気持ちを行動にうつすチャンス。でも油断はせずに。" },
  { id: "daidaikichi", word: "大大吉", yomi: "だいだいきち", category: "omikuji", meaning: "大吉よりさらによい、めったに出ない特別な運勢。恋ことみくじでは大安やイベントの日にだけ出ることがある。", hint: "出会えたらとてもラッキー。うれしい気持ちを大切な人とわけあってね。" },
  { id: "chukichi", word: "中吉", yomi: "ちゅうきち", category: "omikuji", meaning: "大吉の次によいとされることの多い運勢。順番は神社やお寺によってちがう。", hint: "いい流れの日。気負わず、いつもの一歩を大切に。" },
  { id: "shokichi", word: "小吉", yomi: "しょうきち", category: "omikuji", meaning: "ささやかなよいことがあるとされる運勢。", hint: "小さなうれしいことを見つけると、心がぽっとあたたまります。" },
  { id: "kichi", word: "吉", yomi: "きち", category: "omikuji", meaning: "よい運勢をあらわす、おみくじの基本のことば。", hint: "おだやかな毎日の積み重ねが、恋の土台になります。" },
  { id: "suekichi", word: "末吉", yomi: "すえきち", category: "omikuji", meaning: "今はひかえめでも、これから先によくなっていくとされる運勢。", hint: "あせらなくて大丈夫。ゆっくり上がっていく途中の日です。" },
  { id: "daikyo", word: "大凶", yomi: "だいきょう", category: "omikuji", meaning: "おみくじで、注意が必要なことをあらわすことば。悪いことが起きるという意味ではない。", hint: "大凶は「ここから上がっていくしるし」。今日は自分にやさしくする日にしよう。" },
  { id: "rokuyo", word: "六曜", yomi: "ろくよう", category: "omikuji", meaning: "大安・友引・先勝・先負・赤口・仏滅の六つで、日の吉凶をあらわす暦の考え方。", hint: "暦は気分をととのえるための目安。どんな日も、大切な一日にできます。", link: { href: "/calendar", label: "恋みくじカレンダー" } },
  { id: "taian", word: "大安", yomi: "たいあん", category: "omikuji", meaning: "六曜のひとつで、何をするにもよいとされる日。恋ことみくじでは大安の日に大吉が出やすくなる。", hint: "大安の日は、伝えたい気持ちを言葉にするのにぴったりです。", link: { href: "/calendar", label: "次の大安を見る" } },
  { id: "enmusubi", word: "縁結び", yomi: "えんむすび", category: "omikuji", meaning: "人と人、とくに男女の縁が結ばれること。また、それを願うこと。", hint: "縁は、日々のあいさつや小さな親切から少しずつ育っていきます。" },
  { id: "akai-ito", word: "赤い糸", yomi: "あかいいと", category: "omikuji", meaning: "結ばれる運命のふたりの小指は、目に見えない赤い糸でつながっているという言い伝え。", hint: "運命を待つだけでなく、自分から一歩ふみ出すことで縁はつながります。" },
  { id: "omamori", word: "お守り", yomi: "おまもり", category: "omikuji", meaning: "身につけたり持ち歩いたりして、よいことを願ったり、身を守ったりするためのもの。", hint: "大凶の日には「おまもりの言葉」が出ます。心のお守りにしてね。" },
];
