// Short how-to videos (2027-01-01). One video per main page: each video
// lives on its own page (components/GuideVideo.tsx) and all of them are
// also collected on /guide. Files: public/videos/<slug>.mp4 with a poster
// and Japanese captions beside them. Each slug has two cuts: mobile
// 720x1280 (<slug>.mp4) and desktop 1280x720 (<slug>-desktop.mp4).
export const GUIDE_VIDEOS = [
  { slug: "home-draw", title: "恋みくじのひき方", href: "/draw", steps: ["ホームで「恋みくじをひく」をタップ", "ニックネームと恋の状況を選ぶ", "札を選んで、今日の言葉を受け取る"] },
  { slug: "aisho", title: "相性みくじの使い方", href: "/aisho", steps: ["ふたりのニックネームを入れる", "恋の状況を選ぶ", "相性％とアドバイスを読む"] },
  { slug: "signs", title: "脈ありサイン診断", href: "/signs", steps: ["診断をはじめる", "質問に答えていく", "結果と次の一歩を確認する"] },
  { slug: "love-type", title: "恋愛タイプ診断", href: "/love-type", steps: ["診断をはじめる", "質問に答えていく", "自分の恋愛タイプを知る"] },
  { slug: "calendar", title: "大安カレンダー", href: "/calendar", steps: ["今月のカレンダーを見る", "大安の日を確認する", "大切な日の参考にする"] },
  { slug: "tarot", title: "恋愛タロット", href: "/tarot", steps: ["1枚引きか3枚引きを選ぶ", "カードを選ぶ", "カードの意味を読む"] },
  { slug: "tanjoubi-seiza", title: "誕生日・星座占い", href: "/tanjoubi", steps: ["誕生日から占う", "今日の星座ランキングを見る", "自分の星座をタップして詳しく見る"] },
  { slug: "column", title: "恋のコラム", href: "/column", steps: ["気になる記事を選ぶ", "記事を読む", "関連記事もチェックする"] },
  { slug: "ema", title: "恋の絵馬", href: "/ema", steps: ["願いごとを書く", "デザインを選んで投稿する", "確認のあと絵馬に飾られます"] },
  { slug: "collection-history", title: "図鑑と履歴", href: "/collection", steps: ["集めた言葉を図鑑で見る", "履歴で過去の結果を振り返る", "毎日ひいてコレクションを増やす"] },
  { slug: "tools", title: "すべてのツール", href: "/tools", steps: ["ツール一覧を開く", "使いたい占い・診断を選ぶ", "気分に合わせて楽しむ"] },
] as const;

export type GuideVideoSlug = (typeof GUIDE_VIDEOS)[number]["slug"];

export function guideVideo(slug: GuideVideoSlug) {
  const video = GUIDE_VIDEOS.find((g) => g.slug === slug);
  if (!video) throw new Error(`unknown guide video: ${slug}`);
  return video;
}
