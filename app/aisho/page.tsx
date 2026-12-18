import type { Metadata } from "next";
import AishoApp from "./AishoApp";

export const metadata: Metadata = {
  title: "ふたり相性みくじ｜恋ことみくじ",
  description: "ふたりのニックネームを入れるだけで、今日のふたりの相性がわかる無料の相性みくじ。解説と次の一歩つき。名前はあなたの端末の中だけに保存されます。",
};

export default function AishoPage() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">ふたり相性みくじ</h1>
        <p className="text-sm text-muted">
          ふたりのニックネームを入れると、今日のふたりの相性がわかります。
          <br />
          同じふたりの結果は1日ひとつ。朝4時に新しくなります。
        </p>
      </header>
      <AishoApp />
      <p className="text-center text-xs text-muted">
        名前と生年月日はこの端末の中だけに保存され、サーバーには送られません。
        <br />
        占いはエンターテインメントです。結果は未来を約束するものではありません。
      </p>
    </div>
  );
}
