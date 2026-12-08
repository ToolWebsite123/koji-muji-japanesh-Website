import type { Metadata } from "next";
import { LOVE_WORDS } from "@/lib/words";
import WordList from "./WordList";

export const metadata: Metadata = {
  title: "恋の言葉辞典｜恋ことみくじ",
  description: `片思い・脈あり・既読スルー・大安など、恋とおみくじにまつわる${LOVE_WORDS.length}の言葉を、やさしく説明する辞典です。`,
};

export default function WordsPage() {
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-extrabold">恋の言葉辞典</h1>
        <p className="text-sm text-muted">
          恋をしていると出会う言葉や、恋みくじに出てくる言葉を、やさしく説明しています。
          <br />
          ひとつひとつに、恋ことみくじからの小さなヒントつき。
        </p>
      </header>
      <WordList words={LOVE_WORDS} />
    </div>
  );
}
