// What the site says about where its messages come from. One place, so every page says the same.
// It must stay TRUE: never claim who or what wrote the texts. The sentence about the owner's
// check appears only when no fortune is `draft: true` any more (npm run fortunes:approve).

import { FORTUNES } from "./fortunes";

export function messageOrigin(allReviewed: boolean): string {
  const checked = allReviewed ? "で、運営者が一つずつ確認しています" : "です";
  return `メッセージは恋ことみくじのために用意したオリジナル${checked}。サイトの中でAIが文章を作ることはなく、入力内容をAIに送ることもありません。`;
}

export const MESSAGE_ORIGIN = messageOrigin(FORTUNES.every((f) => !f.draft));
