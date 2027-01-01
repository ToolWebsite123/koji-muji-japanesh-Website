// お知らせ (Phase A): real site updates only, newest first.
// Dates are the day the change was made; never announce a feature
// before it exists in the code.

export type NewsItem = { date: string; title: string; body: string; href?: string };

export const NEWS: NewsItem[] = [
  {
    date: "2027-01-01",
    title: "遠距離恋愛占いと血液型相性を追加しました",
    body: "会えない日の気持ちに寄りそう遠距離恋愛占いと、ふたりの血液型で見る血液型相性を追加しました。どちらも無料・登録なしで、入力は端末の外に出ません。",
    href: "/enkyori",
  },
  {
    date: "2027-01-01",
    title: "みんなの今日の結果と、大大吉の残り数を表示するようになりました",
    body: "トップページで、今日と今月に実際に引かれた恋みくじの数と運勢の割合、大安・行事の日に大大吉があと何通残っているかを見られるようになりました。数字は実際の集計です。",
    href: "/#minna-no-kekka",
  },
  {
    date: "2027-01-01",
    title: "季節の恋みくじが図鑑に集まるようになりました",
    body: "バレンタイン・さくら・七夕・ハロウィン・クリスマスの季節限定の言葉50通が、恋みくじ図鑑に集まるようになりました。期間中に引いた言葉が残ります。",
    href: "/collection",
  },
  {
    date: "2026-12-21",
    title: "みんなの恋ことばの投稿をはじめました",
    body: "あなたの短い恋の言葉を投稿できるようになりました。運営者が確認して承認した言葉だけが、みんなの恋ことばとして公開されます。",
    href: "/post?tab=fortune",
  },
  {
    date: "2026-12-21",
    title: "恋愛タロット・誕生日占い・縁結び神社・おみくじ順番を追加しました",
    body: "大アルカナ22枚の恋愛タロット、誕生日の月と日で見る誕生日占い、恋愛おみくじが引ける神社のガイド、おみくじの順番と意味の解説を追加しました。",
    href: "/tools",
  },
];
