// /llms.txt body (audit H8): plain-text site summary for AI crawlers,
// grouped in sections. Every indexable page is listed — /guide and the
// six column articles included (column lines are generated from
// lib/columns.ts so a new column can never be forgotten here).
//
// Gates, same rules as sitemap.xml and the pages' robots meta:
// - the 427 /kotoba/f001-f427 detail pages only while KOTOBA_INDEXABLE
// - the worry guides only while WORRY_INDEXABLE (lib/seo-pages.ts)
// - /post and /voice only while their board has a public item
//   (lib/board-indexing.ts), so an empty noindex board is never listed.
//   The served file is the static public/llms.txt (empty-board counts)
//   for speed — the dynamic D1 route took 1.5-2.2 s live and timed out
//   PageSpeed's Agentic fetch. lib/llms-txt.test.ts pins the static file
//   to buildLlmsTxt({ post: 0, voice: 0 }); regenerate it from there
//   when this body changes (board lines join on that regeneration).
// /draw is deliberately not listed (it is noindex).

import { boardIndexable, type BoardPublicCounts } from "./board-indexing";
import { COLUMNS } from "./columns";
import { KOTOBA_INDEXABLE, WORRY_INDEXABLE } from "./seo-pages";

const COLUMN_LINES = COLUMNS.map(
  (c) => `- [${c.title}](https://www.koimikujido-omikujido.com/column/${c.slug}): ${c.metaDescription}`,
).join("\n");

// Detail-page note appended to the single /kotoba line below while
// KOTOBA_INDEXABLE — never a second link to /kotoba (2027-01-02: the
// duplicate /kotoba link was removed from public/llms.txt and here).
const KOTOBA_DETAIL_NOTE =
  "。427通りの言葉それぞれの詳細ページ（/kotoba/f001〜/kotoba/f427）には運勢のカード画像、解説、次の一歩、恋の状況タグ、似ている言葉つき";

const WORRY_LINES = `- [恋の悩みガイド（いまの気持ちに寄りそう言葉）](https://www.koimikujido-omikujido.com/worry): 片思い・返信待ち・告白の迷い・交際中・失恋・出会いなど、状況別の読みものと小さな一歩
- [片思い中のあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/kataomoi): 片思い中の気持ちに寄りそう読みもの。占いではなく気持ちを整えるためのガイド
- [返信待ちのあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/henshin-machi): 返信待ち・既読スルーが不安な日の読みもの
- [告白しようか迷うあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/kokuhaku): 告白のタイミングや伝え方で迷う日の読みもの
- [交際中のあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/koukaichu): 交際中の小さなすれ違いや連絡のペースに悩む日の読みもの
- [失恋したばかりのあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/shitsuren): 失恋直後に心を休めるための読みもの
- [復縁したいあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/fukuen): 復縁したい気持ちを整理するための読みもの。占いではなく気持ちを整えるためのガイド
- [出会いがほしいあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/deai): 出会いを願って焦ってしまう日の読みもの
- [遠距離恋愛中のあなたへ（恋の悩みガイド）](https://www.koimikujido-omikujido.com/worry/enkyori): 会えない日がつらいときの読みもの。連絡のペースや次に会う日までの楽しみ方
`;

export function buildLlmsTxt(boardCounts: BoardPublicCounts): string {
  const postLine = boardIndexable(boardCounts.post)
    ? `- [みんなの恋の声](https://www.koimikujido-omikujido.com/post): 名前を出さずに恋のうれしかったこと・せつなかったことを書ける場所。掲載は確認後に承認されたものだけ\n`
    : "";
  const voiceLine = boardIndexable(boardCounts.voice)
    ? `- [みんなの声ボード](https://www.koimikujido-omikujido.com/voice): 「こんな機能がほしい」など恋ことみくじへの要望を送れる場所。掲載は確認後に承認されたものだけ\n`
    : "";
  return `# 恋ことみくじ

> 一日ひとつ引ける無料の恋みくじ（恋愛おみくじ）。17の恋の状況に合わせた言葉、解説、次の一歩を届けます。会員登録なし。占い・診断の入力は、書かれているものを除いて端末の外に出ません。

## 恋みくじ・占い・診断

- [恋ことみくじ（恋みくじ）](https://www.koimikujido-omikujido.com/): 一日ひとつ引ける無料の恋みくじ。17の恋の状況に合わせた言葉と解説、次の一歩が届く。会員登録なし
- [脈あり診断（脈ありサインチェック）](https://www.koimikujido-omikujido.com/signs): 10問のはい・いいえで脈ありサインを数える無料チェック。答えは送信されない
- [脈あり LINEサイン（LINE脈ありチェック）](https://www.koimikujido-omikujido.com/signs/line): 返信の速さ・既読スルー・スタンプなどLINEの脈ありサインを10問で数える無料チェック。答えは送信されない
- [職場 脈ありサイン（職場・バイト脈ありチェック）](https://www.koimikujido-omikujido.com/signs/shokuba): 職場・バイト・部活の脈ありサインを10問で数える無料チェック。仕事の親切との違いと立場の差があるときの安全な考え方つき。答えは送信されない
- [恋愛タイプ診断](https://www.koimikujido-omikujido.com/love-type): 12問で8つの恋愛タイプがわかる無料診断。答えは送信されない
- [運命の人占い（ソウルメイト診断）](https://www.koimikujido-omikujido.com/soulmate): ニックネームと誕生日（月・日）だけでソウルメイト度がわかる無料診断。入力は送信されない
- [新年のおみくじ（新年恋みくじ）](https://www.koimikujido-omikujido.com/shinnen): 一年に一度だけ引ける無料の新年恋みくじ。12か月の恋ごよみと恋の追い風月つき。結果は送信されない
- [季節の恋みくじ](https://www.koimikujido-omikujido.com/season): バレンタイン・さくら・七夕・ハロウィン・クリスマスの期間だけ引ける無料の季節恋みくじ。言葉は50通、結果は送信されない
- [片思い占い（片思い中の恋みくじ）](https://www.koimikujido-omikujido.com/kataomoi): 「片思い中」を選んだ状態で一日ひとつ引ける無料の恋みくじ。運勢と言葉、解説、次の一歩つき、登録不要
- [復縁占い（復縁したい日の恋みくじ）](https://www.koimikujido-omikujido.com/fukuen): 「復縁したい」を選んだ状態で一日ひとつ引ける無料の恋みくじ。運勢と言葉、解説、次の一歩つき、登録不要
- [遠距離恋愛占い（遠距離恋愛中の恋みくじ）](https://www.koimikujido-omikujido.com/enkyori): 「遠距離恋愛中」を選んだ状態で一日ひとつ引ける無料の恋みくじ。運勢と言葉、解説、次の一歩つき、登録不要
- [恋愛タロット（片思い・相手の気持ち）](https://www.koimikujido-omikujido.com/tarot): 大アルカナ22枚の無料恋愛タロット。1枚引きと相手の気持ちをみる3枚引き、全22枚の正位置・逆位置の意味つき。入力・登録不要
- [誕生日占い（星座で見る恋愛の傾向）](https://www.koimikujido-omikujido.com/tanjoubi): 誕生日の月と日だけで12星座の恋愛の傾向とアドバイス、星座同士の相性表が分かる無料の占い。年は聞かず、入力は端末の中だけ
- [今日の星座恋愛運](https://www.koimikujido-omikujido.com/seiza): 12星座の今日の恋愛運ランキング。日付で決まり、毎日変わる。目安として楽しむもの
- [大安・六曜カレンダー](https://www.koimikujido-omikujido.com/calendar): 今日の六曜と今月の大安、一粒万倍日・天赦日がわかる無料カレンダー
- [おみくじ手作り（印刷できる恋みくじ）](https://www.koimikujido-omikujido.com/print): 文化祭・イベント用の恋みくじを10〜100枚、A4に9枚ずつ無料で印刷できるテンプレート。切り取り線と折り線つき、登録不要
- [占い・診断いちらん](https://www.koimikujido-omikujido.com/tools): 恋みくじ・相性みくじ・恋愛タイプ診断・ソウルメイト診断など、すべての占い・診断とツールのまとめ。すべて無料・登録なし

## 相性診断

- [ふたり相性みくじ（相性占い）](https://www.koimikujido-omikujido.com/aisho): ふたりのニックネーム（生年月日は任意）で今日の恋愛の相性がわかる無料診断。名前と生年月日は端末の外に出ない
- [五行相性](https://www.koimikujido-omikujido.com/aisho/gogyo): 生まれ年から見る五行の相性診断。入力は端末の中だけ
- [姓名相性](https://www.koimikujido-omikujido.com/aisho/seimei): ふたりの名前の響きで見る相性診断。入力は端末の中だけ
- [九星相性](https://www.koimikujido-omikujido.com/aisho/kyusei): 生まれ年から見る九星気学の相性診断。入力は端末の中だけ
- [数秘相性](https://www.koimikujido-omikujido.com/aisho/suuhi): 誕生日の数字で見る数秘術の相性診断。入力は端末の中だけ
- [血液型相性](https://www.koimikujido-omikujido.com/ketsueki): ふたりの血液型を選ぶだけで読める無料の相性診断。A型・B型・O型・AB型の全10ペアの読みものつき。選んだ血液型は送信されない
- [恋愛タイプ相性（8タイプ全36ペア）](https://www.koimikujido-omikujido.com/love-type/aisho): 恋愛タイプ8タイプ全36ペア（/love-type/aisho/[タイプ]-[タイプ]）の相性一覧。ペアごとの良さ、すれ違いやすい点、会話のコツ、デートのヒントつき

## 読みもの・ガイド

- [English guide](https://www.koimikujido-omikujido.com/en): What koi-mikuji is, how the daily love fortune works, in English
- [使い方ガイド](https://www.koimikujido-omikujido.com/guide): 恋ことみくじの使い方を、矢印つきの画像で紹介するガイド。恋みくじのひき方、相性診断、タロット、絵馬など、各ページの使い方を3ステップで確認できる
- [恋のコラム](https://www.koimikujido-omikujido.com/column): バレンタイン・ホワイトデー・七夕・夏祭り・卒業の季節コラムと、結果の見かたの解説
${COLUMN_LINES}
- [おみくじ順番（大吉・吉・中吉・小吉・末吉の意味）](https://www.koimikujido-omikujido.com/omikuji-junban): おみくじの順番は全国共通ではなく神社ごとに違うこと、半吉・末小吉・平の意味、凶の結び方・持ち帰り方、恋愛・待ち人の読み方の解説
- [縁結び神社（恋愛おみくじが引ける神社）](https://www.koimikujido-omikujido.com/jinja): 東京大神宮・川越氷川神社・貴船神社・恋木神社・露天神社の特徴と最寄り駅、参拝の作法を公式サイトで確かめた情報だけで紹介
- [恋愛用語（恋の言葉辞典）](https://www.koimikujido-omikujido.com/words): 胸キュン・脈あり・既読スルーなど37語の意味と読み方、ヒントつき
- [恋みくじの言葉一覧（427通り）](https://www.koimikujido-omikujido.com/kotoba): 恋ことみくじに入っている427の言葉を運勢と恋の状況で探せる一覧。解説と次の一歩つき${KOTOBA_INDEXABLE ? KOTOBA_DETAIL_NOTE : ""}
${WORRY_INDEXABLE ? WORRY_LINES : ""}- [恋ことみくじのしくみ（確率とデータの扱い）](https://www.koimikujido-omikujido.com/about-mikuji): 運勢の出る確率、大安の日のルール、入力データの扱いの説明
- [よくある質問](https://www.koimikujido-omikujido.com/faq): 使いかた、1日に引ける回数、大大吉、履歴の引き継ぎなどの質問と答え
- [お知らせ](https://www.koimikujido-omikujido.com/news): 新しい占い・診断の追加や機能の変更のお知らせ一覧

## みんなの場所

- [恋の絵馬](https://www.koimikujido-omikujido.com/ema): 恋の願いごとを書ける絵馬壁。運営が確認して承認したものだけ公開
${postLine}- [みんなの恋ことば](https://www.koimikujido-omikujido.com/kotoba#minna-no-kotoba): 読者が投稿した短い恋の言葉のうち、運営者が確認して承認したものだけを公開する一覧。言葉ごとのページ（/kotoba/u<番号>）つき。投稿は https://www.koimikujido-omikujido.com/post?tab=fortune から
${voiceLine}
## サイト情報

- [運営者情報](https://www.koimikujido-omikujido.com/about): 恋ことみくじを運営している人と連絡先の案内
- [お問い合わせ](https://www.koimikujido-omikujido.com/contact): 不具合の報告や削除・訂正の依頼などの問い合わせフォーム
- [利用規約](https://www.koimikujido-omikujido.com/terms): 恋ことみくじを使うときのルール
- [プライバシーポリシー](https://www.koimikujido-omikujido.com/privacy): 入力データの保存場所と扱いについての説明
- [外部送信ポリシー](https://www.koimikujido-omikujido.com/external): アクセス解析などで外部に送信される情報の一覧
- [免責事項・困ったときの相談先](https://www.koimikujido-omikujido.com/disclaimer): 結果の受け止めかたと、つらいときの相談窓口の案内
`;
}
