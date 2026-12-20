// GET /llms.txt — plain-text site summary for AI crawlers (owner's doc, section 9).

export const dynamic = "force-static";

const BODY = `# 恋ことみくじ

> 一日ひとつ引ける無料の恋みくじ（恋愛おみくじ）。17の恋の状況に合わせた言葉、解説、次の一歩を届けます。会員登録なし。

- [恋みくじを引く](https://koimikujido.com/draw)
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
`;

export function GET(): Response {
  return new Response(BODY, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
