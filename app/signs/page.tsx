import type { Metadata } from "next";
import SignsCheck from "./SignsCheck";

export const metadata: Metadata = {
  title: "脈ありサインチェック｜恋ことみくじ",
  description: "10個の質問に「はい」「いいえ」で答えるだけの、無料の脈ありサインチェック。やさしいアドバイスつき。答えはどこにも送られません。",
};

export default function SignsPage() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">脈ありサインチェック</h1>
        <p className="text-sm text-muted">
          気になる相手を思いうかべながら、10個の質問に答えてね。
          <br />
          答えはこの画面の中だけで使われ、どこにも送られません。
        </p>
      </header>
      <SignsCheck />
      <p className="text-center text-xs text-muted">サインはあくまで目安です。相手の気持ちは、相手だけのもの。楽しむ気持ちで使ってね。</p>
    </div>
  );
}
