// 相性の見方いろいろ (Phase D): 五行 / 姓名 / 九星 / 数秘の4つの簡易版。
//
// Browser-only by design: every function here is pure and deterministic, so
// the component can run it on the device. Names and birthdays are never
// sent to, or stored on, a server by this module.
//
// Honesty notes (also shown on the pages):
// - These are simplified, original readings for fun, not a full 四柱推命・
//   姓名判断・九星気学・数秘術の鑑定. Each method says what it actually uses.
// - The 相性% is a 目安 (a playful guide), never a verdict on a real pair.
//   The bands are deliberately gentle: there is no "bad" result here.

import { normalizeName } from "./aisho";

export type AishoMethodId = "gogyo" | "seimei" | "kyusei" | "suuhi";

export type AishoMethodMeta = {
  id: AishoMethodId;
  path: string;
  name: string; // 五行相性 など
  shortName: string; // 五行
  inputKind: "birthday" | "name";
  inputLabel: string;
  howItWorks: string; // what the simplified calculation actually uses
};

export const AISHO_METHODS: AishoMethodMeta[] = [
  {
    id: "gogyo",
    path: "/aisho/gogyo",
    name: "五行相性",
    shortName: "五行",
    inputKind: "birthday",
    inputLabel: "生年月日",
    howItWorks:
      "生まれた年の干（十干）から、木・火・土・金・水のどれに近いかを見て、ふたりの関係（相生・比和・相剋）で読みます。四柱推命の本格的な鑑定ではなく、年の五行だけを使う簡易版です。",
  },
  {
    id: "seimei",
    path: "/aisho/seimei",
    name: "姓名相性",
    shortName: "姓名",
    inputKind: "name",
    inputLabel: "名前（ニックネーム可）",
    howItWorks:
      "入力された名前の文字数と響きから、ふたりの名前の数字（1〜9）を作って読みます。漢字の画数を使う本格的な姓名判断ではなく、ひらがな・カタカナ・ニックネームでも楽しめる簡易版です。",
  },
  {
    id: "kyusei",
    path: "/aisho/kyusei",
    name: "九星気学相性",
    shortName: "九星",
    inputKind: "birthday",
    inputLabel: "生年月日",
    howItWorks:
      "生年月日から本命星（一白水星〜九紫火星）を出し、その星の五行の関係で読みます。立春（2月4日ごろ）より前に生まれた人は前年の星として扱う簡易版です。",
  },
  {
    id: "suuhi",
    path: "/aisho/suuhi",
    name: "数秘術相性",
    shortName: "数秘",
    inputKind: "birthday",
    inputLabel: "生年月日",
    howItWorks:
      "生年月日の数字をすべて足して一桁にした数（ライフパスナンバーの簡易版。11と22はそのまま残します）同士の組み合わせで読みます。",
  },
];

export function aishoMethodMeta(id: AishoMethodId): AishoMethodMeta {
  const found = AISHO_METHODS.find((m) => m.id === id);
  if (!found) throw new Error(`unknown aisho method ${id}`);
  return found;
}

export const AISHO_METHOD_DISCLAIMER =
  "相性%は、ふたりの会話のきっかけとして楽しむための目安です。性格や恋の結果を決めるものではなく、数字が低めでも相性が悪いということではありません。大切なのは、実際の相手とのやりとりです。入力した名前と生年月日はこの端末の中だけで使われ、送信も保存もされません。";

export type AishoPersonInput = { name?: string; birthday?: string };

export type AishoMethodResult = {
  method: AishoMethodId;
  percent: number; // gentle band, see percentInBand
  bandLabel: string; // e.g. "空気が合いやすい目安"
  title: string;
  text: string;
  tip: string;
  // What each person came out as, e.g. ["木の人", "火の人"] in input order
  labels: [string, string];
  relationLabel: string; // e.g. "相生（木は火を育てる）"
};

// FNV-1a 32-bit, same family as lib/aisho.ts: small, stable, deterministic.
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// Percent inside a gentle band. The exact value is deterministic for the
// same pair (order-free) so re-checking never changes the answer, but the
// band — not the last digit — is what the reading is about.
function percentInBand(method: AishoMethodId, keyA: string, keyB: string, low: number, high: number): number {
  const pair = [keyA, keyB].sort().join("\u0001");
  return low + (hash(`${method}:${pair}`) % (high - low + 1));
}

function bandLabel(percent: number): string {
  if (percent >= 90) return "空気がとても合いやすい目安";
  if (percent >= 82) return "空気が合いやすい目安";
  if (percent >= 74) return "育てていける目安";
  return "違いから学び合える目安";
}

// --- 五行 -----------------------------------------------------------------

export type GogyoElement = "wood" | "fire" | "earth" | "metal" | "water";

export const GOGYO_LABEL: Record<GogyoElement, string> = {
  wood: "木",
  fire: "火",
  earth: "土",
  metal: "金",
  water: "水",
};

const GOGYO_PERSON: Record<GogyoElement, string> = {
  wood: "まっすぐ伸びる木の人。新しいことへの好奇心と、成長したい気持ちが魅力です。",
  fire: "あたたかく照らす火の人。明るさと情熱で、周りの空気を軽くできます。",
  earth: "どっしり支える土の人。落ち着きと誠実さで、相手に安心感を与えます。",
  metal: "きらりと光る金の人。芯の強さと、物事を整えるセンスが魅力です。",
  water: "やわらかく流れる水の人。共感力が高く、相手の気持ちに寄り添えます。",
};

// 十干 by year: (year - 4) mod 10 -> 甲乙(木) 丙丁(火) 戊己(土) 庚辛(金) 壬癸(水).
// Year only, no 立春 adjustment — that is the stated simplification here
// (九星 below does apply the 立春 boundary, and says so).
const STEM_ELEMENTS: GogyoElement[] = [
  "wood", "wood", "fire", "fire", "earth", "earth", "metal", "metal", "water", "water",
];

export function gogyoElementOf(birthday: string): GogyoElement {
  const year = Number(birthday.slice(0, 4));
  return STEM_ELEMENTS[(((year - 4) % 10) + 10) % 10];
}

// 相生: 木→火→土→金→水→木 (each nourishes the next)
const NOURISHES: Record<GogyoElement, GogyoElement> = {
  wood: "fire",
  fire: "earth",
  earth: "metal",
  metal: "water",
  water: "wood",
};

export type GogyoRelation = "same" | "nourish" | "control";

export function gogyoRelation(a: GogyoElement, b: GogyoElement): GogyoRelation {
  if (a === b) return "same";
  if (NOURISHES[a] === b || NOURISHES[b] === a) return "nourish";
  return "control"; // 相剋 pairs: 木-土, 土-水, 水-火, 火-金, 金-木
}

const GOGYO_RELATION_TEXT: Record<GogyoRelation, { title: string; text: string; tip: string; low: number; high: number }> = {
  nourish: {
    title: "お互いを育て合えるふたり",
    text: "五行では、片方がもう片方を育てる「相生」の関係です。一緒にいると前向きな気持ちが増えやすく、相手のがんばりを自然に応援できる組み合わせです。育てる側・育てられる側が固定しないよう、ときどき役割を入れ替えてみてください。",
    tip: "相手ががんばっていることを、ひとつ言葉で応援する",
    low: 84,
    high: 97,
  },
  same: {
    title: "似た空気で安心できるふたり",
    text: "同じ五行同士の「比和」の関係です。感じ方やペースが似ていて、一緒にいてほっとしやすい組み合わせです。似ているからこそ、意見がぶつかったときはどちらも譲りにくくなるので、小さな希望は早めに言葉にしましょう。",
    tip: "「実はこうしたい」を、小さなことから伝えてみる",
    low: 78,
    high: 92,
  },
  control: {
    title: "違いが刺激になるふたり",
    text: "五行では「相剋」と呼ばれる、少しぶつかりやすい組み合わせです。でも、これは悪い相性という意味ではありません。考え方の違いが、お互いの世界を広げてくれる関係です。相手のやり方を直そうとせず、まず面白がってみてください。",
    tip: "相手のやり方を、直さずに一度だけ真似してみる",
    low: 66,
    high: 83,
  },
};

function gogyoRelationLabel(a: GogyoElement, b: GogyoElement, relation: GogyoRelation): string {
  if (relation === "same") return `比和（${GOGYO_LABEL[a]}と${GOGYO_LABEL[b]}）`;
  if (relation === "nourish") {
    const [from, to] = NOURISHES[a] === b ? [a, b] : [b, a];
    return `相生（${GOGYO_LABEL[from]}は${GOGYO_LABEL[to]}を育てる）`;
  }
  return `相剋（${GOGYO_LABEL[a]}と${GOGYO_LABEL[b]}）`;
}

// --- 九星 -----------------------------------------------------------------

export type KyuseiStar = {
  number: number; // 1-9
  name: string; // 一白水星 など
  element: GogyoElement;
  text: string;
};

export const KYUSEI_STARS: KyuseiStar[] = [
  { number: 1, name: "一白水星", element: "water", text: "柔軟で聞き上手。相手の気持ちを受け止めるのが得意です。" },
  { number: 2, name: "二黒土星", element: "earth", text: "面倒見がよく、コツコツ支える誠実さが魅力です。" },
  { number: 3, name: "三碧木星", element: "wood", text: "明るく行動的。新しい話題で場を盛り上げられます。" },
  { number: 4, name: "四緑木星", element: "wood", text: "穏やかで人当たりがよく、縁を大切にする人です。" },
  { number: 5, name: "五黄土星", element: "earth", text: "存在感があり、頼られると力を発揮する人です。" },
  { number: 6, name: "六白金星", element: "metal", text: "まっすぐで責任感が強く、約束を大切にします。" },
  { number: 7, name: "七赤金星", element: "metal", text: "話し上手で楽しむことが得意。笑顔が魅力です。" },
  { number: 8, name: "八白土星", element: "earth", text: "粘り強く、時間をかけて信頼を積み重ねる人です。" },
  { number: 9, name: "九紫火星", element: "fire", text: "華やかで直感が鋭く、気持ちの表現が上手です。" },
];

function digitSum(n: number): number {
  let sum = 0;
  for (const ch of String(n)) sum += Number(ch);
  return sum;
}

function reduceToDigit(n: number): number {
  let v = n;
  while (v > 9) v = digitSum(v);
  return v;
}

// 本命星 from the birth year. Born before 立春 (around Feb 4) counts as the
// previous year — the usual simplified boundary, stated on the page.
export function kyuseiStarOf(birthday: string): KyuseiStar {
  const year = Number(birthday.slice(0, 4));
  const monthDay = birthday.slice(5); // "MM-DD"
  const effectiveYear = monthDay < "02-04" ? year - 1 : year;
  let star = 11 - reduceToDigit(effectiveYear);
  if (star > 9) star -= 9;
  return KYUSEI_STARS[star - 1];
}

// --- 数秘 -----------------------------------------------------------------

// ライフパスナンバーの簡易版: sum every digit of YYYYMMDD, reduce to one
// digit, keeping the master numbers 11 and 22.
export function suuhiNumberOf(birthday: string): number {
  let v = digitSum(Number(birthday.replace(/-/g, "")));
  while (v > 9 && v !== 11 && v !== 22) v = digitSum(v);
  return v;
}

export const SUUHI_TEXT: Record<number, string> = {
  1: "自分の道をまっすぐ進む、頼れるリーダータイプです。",
  2: "相手に寄り添う優しさと、バランス感覚が魅力です。",
  3: "明るく表現豊かで、一緒にいると楽しい人です。",
  4: "誠実で計画的。安心できる関係を築くのが得意です。",
  5: "自由で好奇心いっぱい。新しい体験を共有できます。",
  6: "愛情深く、相手を大切に守りたい気持ちが強い人です。",
  7: "自分の世界を持ち、深く考える静かな魅力があります。",
  8: "目標に向かって進む力強さと、頼りがいがあります。",
  9: "包容力があり、相手をまるごと受け止められます。",
  11: "直感が鋭く、相手の気持ちを敏感に感じ取れます。",
  22: "大きな夢を形にする力と、落ち着きを併せ持つ人です。",
};

// Pairs that classically balance each other in this simplified reading.
const SUUHI_BALANCED = new Set(["1-2", "2-6", "3-5", "4-8", "6-9", "7-9", "1-5", "3-6"]);

function suuhiRelation(a: number, b: number): "same" | "balanced" | "different" {
  if (a === b) return "same";
  const key = [a, b].sort((x, y) => x - y).join("-");
  return SUUHI_BALANCED.has(key) ? "balanced" : "different";
}

// --- 姓名 -----------------------------------------------------------------

// Simplified name number (1-9): character count plus the sound/shape of the
// written name, normalized the same way as lib/aisho.ts (カタカナ→ひらがな,
// 全角→半角, spaces removed), so the same name always gives the same number
// however it is written. This is deliberately NOT 漢字の画数.
export function seimeiNumberOf(name: string): number {
  const normalized = normalizeName(name);
  let sum = 0;
  for (const ch of normalized) sum += ch.codePointAt(0) ?? 0;
  return (sum % 9) + 1;
}

export const SEIMEI_TEXT: Record<number, string> = {
  1: "まっすぐで芯のある響き。自分の気持ちを大切にできます。",
  2: "やわらかく寄り添う響き。相手を安心させる名前です。",
  3: "明るく弾む響き。一緒にいると楽しくなる名前です。",
  4: "落ち着いて誠実な響き。信頼を積み重ねる名前です。",
  5: "自由で軽やかな響き。新しい風を運ぶ名前です。",
  6: "あたたかく愛情深い響き。大切な人を守る名前です。",
  7: "静かで深みのある響き。自分の世界を持つ名前です。",
  8: "力強く頼れる響き。目標に向かう名前です。",
  9: "包み込むような響き。相手を受け止める名前です。",
};

// --- unified result ---------------------------------------------------------

function numberPairText(kind: "seimei" | "suuhi", relation: "same" | "balanced" | "different") {
  const noun = kind === "seimei" ? "名前の数字" : "数秘の数字";
  if (relation === "same") {
    return {
      title: "同じ数字同士、気持ちが重なりやすいふたり",
      text: `ふたりの${noun}が同じ組み合わせです。感じ方や大切にしたいものが似ていて、言葉にしなくても通じる瞬間が多そうです。似ている分、落ち込んだ日も重なりやすいので、元気なほうがそっと支えてあげてください。`,
      tip: "相手の良いところを、具体的にひとつ褒めてみる",
      low: 80,
      high: 94,
    };
  }
  if (relation === "balanced") {
    return {
      title: "お互いの良さを引き出し合うふたり",
      text: `ふたりの${noun}は、バランスの取りやすい組み合わせです。片方の得意なことが、もう片方の苦手なことをそっと補ってくれます。得意・苦手を認め合うほど、ふたりの空気は心地よくなります。`,
      tip: "苦手なことを、相手にひとつ頼ってみる",
      low: 82,
      high: 96,
    };
  }
  return {
    title: "違うからこそ広がるふたり",
    text: `ふたりの${noun}は、少し離れた組み合わせです。考え方やペースの違いに戸惑う日もあるかもしれませんが、その違いがお互いの世界を広げてくれます。「どうしてそう思うの？」と興味を持って聞くことが、距離を縮める近道です。`,
    tip: "相手の好きなものを、ひとつだけ試してみる",
    low: 68,
    high: 84,
  };
}

// Returns null when a required input is missing/invalid, so the component
// can show its own gentle error instead of a half-made result. Birthday
// format/validity itself is checked by birthdayError() in lib/aisho.ts;
// here we only require the "YYYY-MM-DD" shape.
const BIRTHDAY_SHAPE = /^\d{4}-\d{2}-\d{2}$/;

export function aishoMethodResult(
  method: AishoMethodId,
  a: AishoPersonInput,
  b: AishoPersonInput,
): AishoMethodResult | null {
  if (method === "seimei") {
    const nameA = (a.name ?? "").trim();
    const nameB = (b.name ?? "").trim();
    if (!nameA || !nameB) return null;
    const numA = seimeiNumberOf(nameA);
    const numB = seimeiNumberOf(nameB);
    const relation = suuhiRelation(numA, numB);
    const reading = numberPairText("seimei", relation);
    const percent = percentInBand(method, normalizeName(nameA), normalizeName(nameB), reading.low, reading.high);
    return {
      method,
      percent,
      bandLabel: bandLabel(percent),
      title: reading.title,
      text: `${reading.text} ${nameA}さんは${numA}（${SEIMEI_TEXT[numA]}）${nameB}さんは${numB}（${SEIMEI_TEXT[numB]}）`,
      tip: reading.tip,
      labels: [`${nameA}：${numA}の名前`, `${nameB}：${numB}の名前`],
      relationLabel: relation === "same" ? "同じ数字" : relation === "balanced" ? "バランスの良い組み合わせ" : "少し離れた組み合わせ",
    };
  }

  const bdA = a.birthday ?? "";
  const bdB = b.birthday ?? "";
  if (!BIRTHDAY_SHAPE.test(bdA) || !BIRTHDAY_SHAPE.test(bdB)) return null;

  if (method === "gogyo") {
    const elA = gogyoElementOf(bdA);
    const elB = gogyoElementOf(bdB);
    const relation = gogyoRelation(elA, elB);
    const reading = GOGYO_RELATION_TEXT[relation];
    const percent = percentInBand(method, bdA, bdB, reading.low, reading.high);
    return {
      method,
      percent,
      bandLabel: bandLabel(percent),
      title: reading.title,
      text: `${reading.text} ${GOGYO_PERSON[elA]}${GOGYO_PERSON[elB]}`,
      tip: reading.tip,
      labels: [`${GOGYO_LABEL[elA]}の人`, `${GOGYO_LABEL[elB]}の人`],
      relationLabel: gogyoRelationLabel(elA, elB, relation),
    };
  }

  if (method === "kyusei") {
    const starA = kyuseiStarOf(bdA);
    const starB = kyuseiStarOf(bdB);
    const relation = gogyoRelation(starA.element, starB.element);
    const reading = GOGYO_RELATION_TEXT[relation];
    const percent = percentInBand(method, bdA, bdB, reading.low, reading.high);
    return {
      method,
      percent,
      bandLabel: bandLabel(percent),
      title: reading.title,
      text: `${reading.text} ${starA.name}の人は${starA.text}${starB.name}の人は${starB.text}`,
      tip: reading.tip,
      labels: [starA.name, starB.name],
      relationLabel: gogyoRelationLabel(starA.element, starB.element, relation),
    };
  }

  // suuhi
  const numA = suuhiNumberOf(bdA);
  const numB = suuhiNumberOf(bdB);
  const relation = suuhiRelation(numA, numB);
  const reading = numberPairText("suuhi", relation);
  const percent = percentInBand(method, bdA, bdB, reading.low, reading.high);
  return {
    method,
    percent,
    bandLabel: bandLabel(percent),
    title: reading.title,
    text: `${reading.text} ${numA}の人は${SUUHI_TEXT[numA]}${numB}の人は${SUUHI_TEXT[numB]}`,
    tip: reading.tip,
    labels: [`${numA}の人`, `${numB}の人`],
    relationLabel: relation === "same" ? "同じ数字" : relation === "balanced" ? "バランスの良い組み合わせ" : "少し離れた組み合わせ",
  };
}
