// Situation versions of the 脈ありサインチェック (PHASE 6): LINE/chat and
// workplace. Each has its own 10 questions and its own results written for
// that situation — not the /signs questions with words swapped. Runs only
// in the browser: answers are never sent or saved. All text is original,
// teen-safe, and the result is a gentle hint, never a verdict.

export type SignsVariantResult = {
  id: "many" | "good" | "growing" | "start";
  title: string;
  message: string;
  advice: string[];
};

export type SignsVariant = {
  questions: readonly string[];
  results: SignsVariantResult[]; // many, good, growing, start
};

export function signsVariantResult(variant: SignsVariant, yesCount: number): SignsVariantResult {
  if (yesCount >= 9) return variant.results[0];
  if (yesCount >= 6) return variant.results[1];
  if (yesCount >= 3) return variant.results[2];
  return variant.results[3];
}

// /signs/line — 脈あり LINEサイン: reply speed, read receipts, stamps,
// who starts the talk, group vs one-to-one.
export const LINE_SIGNS: SignsVariant = {
  questions: [
    "用事がなくても、相手からLINEが来ることがある",
    "返信が遅くなったとき、「ごめん、寝てた」など一言そえて戻ってくる",
    "あなたのメッセージに質問が返ってきて、話が続く",
    "スタンプだけでなく、文章でも気持ちが伝わる返信がある",
    "前に話した話題を覚えていて、「あれ、どうなった？」と聞いてくる",
    "写真や、日常の小さなできごとを送ってくれる",
    "既読がついて間があいても、あとで返信が来ることが多い",
    "会う予定や「今度」の話が、LINEの中で具体的に進む",
    "あなたが送る前に、相手から新しい話題が始まることがある",
    "グループLINEだけでなく、ふたりのトークでも話してくれる",
  ],
  results: [
    {
      id: "many",
      title: "LINEの温度は、かなりあたたかそうです",
      message:
        "相手から始まる話題、覚えていてくれる前の話、具体的に進む「今度」の話。画面の向こうで、あなたとのやり取りを大切にしている様子がたくさん見えます。",
      advice: [
        "うれしかった返信には、スタンプだけでなく言葉でも「うれしい」を返してみましょう。",
        "「今度」の話が出たら、日にちや場所をひとつ決めて、予定に変えてみて。",
        "返信が速い日も遅い日も、追いメッセージは控えめに。今の心地よいペースが宝物です。",
      ],
    },
    {
      id: "good",
      title: "トークはいい流れで育っています",
      message:
        "質問が返ってきたり、日常のできごとが届いたり。相手があなたとのLINEを楽しんでいるサインが、いくつも重なっています。",
      advice: [
        "相手の話に「それでどうなったの？」と一歩ふみこむと、トークがもっと深まります。",
        "あなたの日常の写真や小さな発見も、ときどき送ってみましょう。",
        "既読の速さで一喜一憂しすぎず、数日単位の流れで見ると安心できます。",
      ],
    },
    {
      id: "growing",
      title: "まだ、トークが育つ前かもしれません",
      message:
        "LINEのサインはまだ少なめです。でも、文字のやり取りが苦手な人もいます。会ったときの様子とあわせて、ゆっくり見ていきましょう。",
      advice: [
        "答えやすい短い質問から始めると、相手も返しやすくなります。",
        "送る回数を増やすより、1通の内容を楽しくするほうを意識してみて。",
        "返信が短い日が続くなら、少し間をあけて、自分の時間を楽しむのも大切です。",
      ],
    },
    {
      id: "start",
      title: "今は、画面の外から始める時期かも",
      message:
        "今のLINEだけでは、相手の気持ちはまだ見えにくいようです。まずは会ったときのあいさつや短い会話から、知り合うきっかけを増やしていきましょう。",
      advice: [
        "LINEで頑張りすぎず、会ったときの笑顔のあいさつを大切にしてみて。",
        "返信を待つ時間がつらい日は、スマホを置いて好きなことをする時間を作りましょう。",
        "何度も送って反応を確かめるより、相手のペースを尊重するほうが伝わります。",
      ],
    },
  ],
};

// /signs/shokuba — 職場 脈ありサイン: break time, shifts, work kindness vs
// personal interest. Written kindly for part-time jobs and school clubs too,
// with work boundaries and power-difference safety in the page content.
export const SHOKUBA_SIGNS: SignsVariant = {
  questions: [
    "仕事（バイト・部活）の用事以外でも、相手から話しかけてくれる",
    "休憩時間や帰り道など、仕事の合間にあなたの近くで話すことがある",
    "あなたのシフトや予定を気にして、聞いてくれる",
    "仕事で困っているとき、気づいて声をかけてくれる",
    "髪型や持ち物、元気のなさなど、あなたの小さな変化に気づいてくれる",
    "仕事以外の趣味や、休みの日の話を相手からしてくれる",
    "あなたが休んだ日やいなかった日に、翌日「大丈夫だった？」と聞いてくれる",
    "みんなの前だけでなく、ふたりで話す時間も自然にある",
    "あなたの好きなものやおすすめを覚えていて、話題に出してくれる",
    "仕事が終わったあとの予定や、次に会う日の話が出る",
  ],
  results: [
    {
      id: "many",
      title: "仕事の合間の空気は、あたたかそうです",
      message:
        "用事以外のおしゃべり、休んだ日の心配、覚えていてくれる好きなもの。仕事の枠を少し越えて、あなたを気にかけている様子がたくさん見えます。",
      advice: [
        "まずは仕事の時間を気持ちよく。信頼は、毎日のていねいな関わりから育ちます。",
        "休憩時間の短い会話で、あなたのことも少し話してみましょう。",
        "誘うときは、断りやすい言い方で。仕事の関係が気まずくならない配慮も大切です。",
      ],
    },
    {
      id: "good",
      title: "いい距離感が育っています",
      message:
        "休憩の会話や、あなたの予定を気にする様子など、相手があなたに心をひらいているサインがいくつも見えます。",
      advice: [
        "相手の趣味や休みの日の話に、質問をひとつ返してみましょう。",
        "仕事用の連絡は仕事の範囲で。私用の話は、休憩などの自然な時間に。",
        "周りの人への態度と比べて、あなたへの特別さを見ると判断しやすくなります。",
      ],
    },
    {
      id: "growing",
      title: "今は、仕事仲間として知り合う時期です",
      message:
        "サインはまだ少なめですが、職場では仕事に集中するのが普通です。まずは安心できる仕事仲間として、少しずつ距離を縮めていきましょう。",
      advice: [
        "あいさつと「ありがとう」をていねいに。それが一番の印象づくりです。",
        "休憩時間に短く話せる話題を、ひとつ見つけてみましょう。",
        "相手が忙しそうなときは無理に話しかけず、タイミングを大切に。",
      ],
    },
    {
      id: "start",
      title: "まだ、はじまりの前かもしれません",
      message:
        "今は仕事の関わりが中心で、気持ちはまだ見えにくいようです。あせる必要はありません。あなたの仕事ぶりと笑顔が、少しずつ伝わっていきます。",
      advice: [
        "まずは自分の仕事や役割を楽しむことを大切にしてみて。",
        "笑顔のあいさつを続けるだけでも、印象はやわらかく変わります。",
        "気持ちがつらくなったら、信頼できる友達や家族に話してみてください。",
      ],
    },
  ],
};
