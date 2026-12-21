// GET /llms.txt — plain-text site summary for AI crawlers (owner's doc, section 9).
// /draw is deliberately not listed (it is noindex); worry pages are listed
// only while WORRY_INDEXABLE (lib/seo-pages.ts).

import { WORRY_INDEXABLE } from "@/lib/seo-pages";

export const dynamic = "force-static";

const BODY_HEAD = `# 恋ことみくじ

> 一日ひとつ引ける無料の恋みくじ（恋愛おみくじ）。17の恋の状況に合わせた言葉、解説、次の一歩を届けます。会員登録なし。

- [ふたり相性みくじ（相性占い）](https://koimikujido.com/aisho)
- [脈あり診断（脈ありサインチェック）](https://koimikujido.com/signs): 10問のはい・いいえで脈ありサインを数える無料チェック。答えは送信されない
- [恋愛タイプ診断](https://koimikujido.com/love-type): 12問で8つの恋愛タイプがわかる無料診断。答えは送信されない
- [恋愛用語（恋の言葉辞典）](https://koimikujido.com/words): 胸キュン・脈あり・既読スルーなど37語の意味と読み方、ヒントつき
- [運命の人占い（ソウルメイト診断）](https://koimikujido.com/soulmate): ニックネームと誕生日（月・日）だけでソウルメイト度がわかる無料診断。入力は送信されない
- [新年のおみくじ（新年恋みくじ）](https://koimikujido.com/shinnen): 一年に一度だけ引ける無料の新年恋みくじ。12か月の恋ごよみと恋の追い風月つき。結果は送信されない
- [クリスマス占い（季節の恋みくじ）](https://koimikujido.com/season): バレンタイン・さくら・七夕・ハロウィン・クリスマスの期間だけ引ける無料の季節恋みくじ。言葉は50通、結果は送信されない
- [おみくじ手作り（印刷できる恋みくじ）](https://koimikujido.com/print): 文化祭・イベント用の恋みくじを10〜100枚、A4に9枚ずつ無料で印刷できるテンプレート。切り取り線と折り線つき、登録不要
- [片思い占い（片思い中の恋みくじ）](https://koimikujido.com/kataomoi): 「片思い中」を選んだ状態で一日ひとつ引ける無料の恋みくじ。運勢と言葉、解説、次の一歩つき、登録不要
- [復縁占い（復縁したい日の恋みくじ）](https://koimikujido.com/fukuen): 「復縁したい」を選んだ状態で一日ひとつ引ける無料の恋みくじ。運勢と言葉、解説、次の一歩つき、登録不要
- [恋みくじの言葉一覧（427通り）](https://koimikujido.com/kotoba)
- [恋ことみくじのしくみ（確率とデータの扱い）](https://koimikujido.com/about-mikuji)
- [大安・六曜カレンダー](https://koimikujido.com/calendar)
- [よくある質問](https://koimikujido.com/faq)
- [占い・診断いちらん](https://koimikujido.com/tools): 恋みくじ・相性みくじ・恋愛タイプ診断・ソウルメイト診断など、すべての占い・診断とツールのまとめ。すべて無料・登録なし
`;

// Worry guide lines: listed only while WORRY_INDEXABLE (lib/seo-pages.ts);
// while false the worry pages are noindex and stay out of llms.txt too.
const WORRY_LINES = `- [恋の悩みガイド（いまの気持ちに寄りそう言葉）](https://koimikujido.com/worry): 片思い・返信待ち・告白の迷い・交際中・失恋・出会いなど、状況別の読みものと小さな一歩
- [片思い中のあなたへ（恋の悩みガイド）](https://koimikujido.com/worry/kataomoi): 片思い中の気持ちに寄りそう読みもの。占いではなく気持ちを整えるためのガイド
- [返信待ちのあなたへ（恋の悩みガイド）](https://koimikujido.com/worry/henshin-machi): 返信待ち・既読スルーが不安な日の読みもの
- [告白しようか迷うあなたへ（恋の悩みガイド）](https://koimikujido.com/worry/kokuhaku): 告白のタイミングや伝え方で迷う日の読みもの
- [交際中のあなたへ（恋の悩みガイド）](https://koimikujido.com/worry/koukaichu): 交際中の小さなすれ違いや連絡のペースに悩む日の読みもの
- [失恋したばかりのあなたへ（恋の悩みガイド）](https://koimikujido.com/worry/shitsuren): 失恋直後に心を休めるための読みもの
- [復縁したいあなたへ（恋の悩みガイド）](https://koimikujido.com/worry/fukuen): 復縁したい気持ちを整理するための読みもの。占いではなく気持ちを整えるためのガイド
- [出会いがほしいあなたへ（恋の悩みガイド）](https://koimikujido.com/worry/deai): 出会いを願って焦ってしまう日の読みもの
`;

const BODY_TAIL = `- [みんなの恋の声](https://koimikujido.com/post): 名前を出さずに恋のうれしかったこと・せつなかったことを書ける場所。掲載は確認後に承認されたものだけ
- [みんなの声ボード](https://koimikujido.com/voice): 「こんな機能がほしい」など恋ことみくじへの要望を送れる場所。掲載は確認後に承認されたものだけ
- [運営者情報](https://koimikujido.com/about)
- [お問い合わせ](https://koimikujido.com/contact)
- [利用規約](https://koimikujido.com/terms)
- [プライバシーポリシー](https://koimikujido.com/privacy)
- [外部送信ポリシー](https://koimikujido.com/external)
- [免責事項・困ったときの相談先](https://koimikujido.com/disclaimer)
`;

const BODY = BODY_HEAD + (WORRY_INDEXABLE ? WORRY_LINES : "") + BODY_TAIL;

export function GET(): Response {
  return new Response(BODY, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
