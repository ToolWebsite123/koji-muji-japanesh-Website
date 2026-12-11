// 恋愛タイプ診断: 12 questions on 3 axes → 8 original love types. Runs on the device only.
//   axis "move":  行動派 (a) / 見守り派 (b)
//   axis "say":   言葉で伝える (a) / 行動で伝える (b)
//   axis "near":  いつも一緒 (a) / 自分の時間も大切 (b)

export type Axis = "move" | "say" | "near";
export type Side = "a" | "b";

export type LoveQuestion = { id: number; axis: Axis; text: string; a: string; b: string };

export const LOVE_QUESTIONS: LoveQuestion[] = [
  { id: 1, axis: "move", text: "気になる人ができたら？", a: "自分から話しかけてみる", b: "まずは遠くから様子を見る" },
  { id: 2, axis: "say", text: "「好き」の伝え方、近いのは？", a: "言葉やメッセージで伝える", b: "さりげない行動で伝える" },
  { id: 3, axis: "near", text: "恋人と過ごす休日、理想は？", a: "朝から夜まで一緒にいたい", b: "半日デートして、あとは自分の時間" },
  { id: 4, axis: "move", text: "グループで遊ぶ計画が出たら？", a: "自分から日にちを決めて誘う", b: "誘われたら喜んで行く" },
  { id: 5, axis: "say", text: "相手の誕生日にうれしいのは？", a: "気持ちを書いた手紙", b: "ほしかったものを覚えていてくれること" },
  { id: 6, axis: "near", text: "メッセージのやりとり、心地いいのは？", a: "こまめに、なんでも話したい", b: "大事なことだけで十分" },
  { id: 7, axis: "move", text: "告白するなら？", a: "タイミングを決めて、自分から", b: "相手の気持ちがわかってから" },
  { id: 8, axis: "say", text: "けんかのあと、仲直りのしかたは？", a: "「ごめんね」とすぐ言葉にする", b: "好きなお菓子を渡して空気を戻す" },
  { id: 9, axis: "near", text: "相手に別の予定があると知ったら？", a: "ちょっとさみしい", b: "わたしも自分の予定を楽しむ" },
  { id: 10, axis: "move", text: "新しいクラスや環境では？", a: "すぐにいろんな人と話す", b: "少しずつなじんでいく" },
  { id: 11, axis: "say", text: "相手のいいところを見つけたら？", a: "その場で「すてき」と伝える", b: "心の中で大事にしておく" },
  { id: 12, axis: "near", text: "ふたりの思い出で大切にしたいのは？", a: "毎日のちょっとした時間", b: "たまの特別なおでかけ" },
];

export type LoveTypeId = "hidamari" | "nagareboshi" | "hanabi" | "kazaguruma" | "tegami" | "tsukiyo" | "komorebi" | "oshibana";

export type LoveType = {
  id: LoveTypeId;
  name: string;
  catch: string;
  about: string;
  strengths: string[];
  advice: string;
  match: LoveTypeId; // 相性のいいタイプ
  color: string; // card and image accent (hex)
  item: "sun" | "star" | "firework" | "pinwheel" | "letter" | "moon" | "leaf" | "flower";
  mood: "smile" | "happy" | "sleepy" | "surprised";
};

// key = move + say + near sides, e.g. "aab"
export const LOVE_TYPES: Record<string, LoveType> = {
  aaa: {
    id: "hidamari",
    name: "ひだまりことり",
    catch: "まっすぐな言葉で、毎日をあたためるタイプ",
    about: "好きな気持ちを自分から言葉にできる、あたたかい人。そばにいる時間そのものを大切にするので、相手は安心して笑顔になれます。",
    strengths: ["気持ちを素直に伝えられる", "小さな毎日を楽しめる", "相手を明るくする"],
    advice: "たまには相手のペースに合わせて、ひと呼吸。待つ時間も、ふたりの思い出になります。",
    match: "komorebi",
    color: "#E9A23B",
    item: "sun",
    mood: "happy",
  },
  aab: {
    id: "nagareboshi",
    name: "ながれぼしことり",
    catch: "思いついたらすぐ伝える、きらめきタイプ",
    about: "行動力があって、言葉もまっすぐ。でも自分の世界も大切にしているので、会うたびに新しい話題を持ってきてくれる人です。",
    strengths: ["決めたら動ける", "言葉に元気がある", "自分らしさを大事にできる"],
    advice: "会えない日も、ひとことメッセージを。あなたの言葉は、相手の一日を明るくします。",
    match: "tsukiyo",
    color: "#7A6BD0",
    item: "star",
    mood: "surprised",
  },
  aba: {
    id: "hanabi",
    name: "はなびことり",
    catch: "行動で想いを打ち上げる、にぎやかタイプ",
    about: "言葉より先に体が動く、頼れる人。一緒にいる時間を楽しくする工夫が得意で、ふたりの予定はいつもわくわくでいっぱいです。",
    strengths: ["計画するのが得意", "相手を楽しませたい", "いざという時に頼れる"],
    advice: "行動にこめた気持ちは、ときどき言葉にもしてみて。「楽しいね」のひとことで、もっと伝わります。",
    match: "tegami",
    color: "#D6305A",
    item: "firework",
    mood: "happy",
  },
  abb: {
    id: "kazaguruma",
    name: "かざぐるまことり",
    catch: "風のように軽やかに動く、自由タイプ",
    about: "フットワークが軽く、相手のためにさっと動ける人。自分の時間も楽しめるので、相手にも心地いい距離をくれます。",
    strengths: ["気配りがすばやい", "ほどよい距離をつくれる", "前向きに切りかえられる"],
    advice: "自由な時間の話も、ときどき相手に聞かせてあげて。知るほど、相手はあなたを近くに感じます。",
    match: "oshibana",
    color: "#2E9C8F",
    item: "pinwheel",
    mood: "smile",
  },
  baa: {
    id: "tegami",
    name: "てがみことり",
    catch: "じっくり育てた想いを、言葉にするタイプ",
    about: "すぐには動かないけれど、心の中で気持ちをていねいに育てる人。伝えるときの言葉は、あたたかくて相手の心に長く残ります。",
    strengths: ["言葉がやさしい", "相手をよく見ている", "気持ちが長続きする"],
    advice: "完ぺきな言葉を待たなくても大丈夫。「話せてうれしい」くらいの小さな一言から始めてみて。",
    match: "hanabi",
    color: "#B0284C",
    item: "letter",
    mood: "smile",
  },
  bab: {
    id: "tsukiyo",
    name: "つきよことり",
    catch: "静かな夜に本音をこぼす、ロマンタイプ",
    about: "ふだんは落ち着いていて、自分の時間も大切にする人。だからこそ、ふたりきりで話す本音の言葉には特別な重みがあります。",
    strengths: ["落ち着いて話を聞ける", "言葉選びがていねい", "ひとりの時間も楽しめる"],
    advice: "「また話したい」と思ったら、それも言葉に。あなたからの誘いを待っている人がいるかもしれません。",
    match: "nagareboshi",
    color: "#4B5BA8",
    item: "moon",
    mood: "sleepy",
  },
  bba: {
    id: "komorebi",
    name: "こもれびことり",
    catch: "さりげない優しさで包みこむ、寄りそいタイプ",
    about: "言葉は少なめでも、相手のことをいつも気にかけている人。飲みものを用意したり、話をじっくり聞いたり、優しさが行動ににじみます。",
    strengths: ["さりげなく気づける", "一緒にいると落ち着く", "相手を大切にできる"],
    advice: "あなたの優しさは、ちゃんと届いています。ときには自分の「してほしい」も、そっと伝えてみて。",
    match: "hidamari",
    color: "#6E9E63",
    item: "leaf",
    mood: "smile",
  },
  bbb: {
    id: "oshibana",
    name: "おしばなことり",
    catch: "大切な想いを、そっとしまっておくタイプ",
    about: "自分のペースを大事にしながら、気持ちを静かに育てる人。派手さはなくても、ゆっくり深まる関係をつくるのが得意です。",
    strengths: ["自分のペースを守れる", "信頼をゆっくり育てる", "思い出を大切にできる"],
    advice: "ほんの少しだけ、気持ちを外に出してみて。小さな一歩でも、相手にはうれしい合図になります。",
    match: "kazaguruma",
    color: "#C77A9A",
    item: "flower",
    mood: "sleepy",
  },
};

export const LOVE_TYPE_LIST = Object.values(LOVE_TYPES);

export function loveTypeById(id: string): LoveType | undefined {
  return LOVE_TYPE_LIST.find((t) => t.id === id);
}

// answers[i] = answer to LOVE_QUESTIONS[i]. A 2–2 tie on an axis goes to that axis's first answer.
export function loveTypeOf(answers: Side[]): LoveType {
  if (answers.length !== LOVE_QUESTIONS.length) throw new Error("answers");
  const key = (["move", "say", "near"] as Axis[])
    .map((axis) => {
      const sides = LOVE_QUESTIONS.map((q, i) => (q.axis === axis ? answers[i] : null)).filter((s): s is Side => s !== null);
      const a = sides.filter((s) => s === "a").length;
      const b = sides.length - a;
      return a === b ? sides[0] : a > b ? "a" : "b";
    })
    .join("");
  return LOVE_TYPES[key];
}

export const LOVE_TYPE_STORE = "koikoto:lovetype:v1";
