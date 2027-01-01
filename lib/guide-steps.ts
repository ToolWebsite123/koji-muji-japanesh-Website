// Arrow step images (owner order 2027-01-01: videos hatao, arrow wali
// step images lagao). One guide per main page: 3 real screenshots with a
// big arrow + number circle + Japanese caption baked in, shown on its
// own page (components/GuideSteps.tsx) and collected on /guide. Files:
// public/guide-steps/<slug>-<step>.webp (mobile) and
// <slug>-<step>-desktop.webp (desktop). Regenerate with
// scripts/gen-guide-steps.mjs against a running preview server.
export const GUIDE_STEPS = [
  { slug: "home-draw", title: "恋みくじのひき方", href: "/draw", steps: ["「恋みくじをひく」をタップ", "ニックネームと恋の状況を選ぶ", "札を選んで、みくじをひく"] },
  { slug: "aisho", title: "相性みくじの使い方", href: "/aisho", steps: ["ふたりのニックネームを入れる", "「相性みくじをひく」をタップ", "相性％とアドバイスを読む"] },
  { slug: "signs", title: "脈ありサイン診断", href: "/signs", steps: ["質問に「はい・いいえ」で答える", "10問すべてに答えていく", "結果と次の一歩を確認する"] },
  { slug: "love-type", title: "恋愛タイプ診断", href: "/love-type", steps: ["当てはまるほうを選ぶ", "12問すべてに答えていく", "自分の恋愛タイプを知る"] },
  { slug: "calendar", title: "大安カレンダー", href: "/calendar", steps: ["今月のカレンダーを見る", "「大安」の日を確認する", "大切な日の参考にする"] },
  { slug: "tarot", title: "恋愛タロット", href: "/tarot", steps: ["1枚引きか3枚引きを選ぶ", "「カードを引く」をタップ", "カードの意味を読む"] },
  { slug: "tanjoubi-seiza", title: "誕生日・星座占い", href: "/tanjoubi", steps: ["誕生日の月と日を選ぶ", "今日の星座ランキングを見る", "自分の星座をタップして詳しく見る"] },
  { slug: "column", title: "恋のコラム", href: "/column", steps: ["気になる記事を選ぶ", "「コラムを読む」をタップ", "記事を読んで、関連記事もチェック"] },
  { slug: "ema", title: "恋の絵馬", href: "/ema", steps: ["願いごとを書く", "デザインを選んで投稿する", "確認のあと絵馬に飾られます"] },
  { slug: "collection-history", title: "図鑑と履歴", href: "/collection", steps: ["集めた言葉を図鑑で見る", "運勢でしぼって振り返る", "毎日ひいてコレクションを増やす"] },
  { slug: "tools", title: "すべてのツール", href: "/tools", steps: ["ツール一覧を開く", "使いたい占い・診断を選ぶ", "気分に合わせて楽しむ"] },
] as const;

export type GuideSlug = (typeof GUIDE_STEPS)[number]["slug"];

export function guideSteps(slug: GuideSlug) {
  const guide = GUIDE_STEPS.find((g) => g.slug === slug);
  if (!guide) throw new Error(`unknown guide: ${slug}`);
  return guide;
}
