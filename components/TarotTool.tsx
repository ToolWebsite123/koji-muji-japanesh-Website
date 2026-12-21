"use client";

import { useState } from "react";
import { drawTarot, THREE_CARD_POSITIONS, type DrawnCard } from "@/lib/tarot";
import TarotCardArt from "./TarotCardArt";

// 恋愛タロット tool (PHASE 2): one-card draw + three-card 相手の気持ち
// spread. Random draw in the browser only; no input, nothing sent or stored.

type Mode = "one" | "three";

export default function TarotTool() {
  const [mode, setMode] = useState<Mode>("one");
  const [drawn, setDrawn] = useState<DrawnCard[] | null>(null);

  const draw = () => setDrawn(drawTarot(mode === "one" ? 1 : 3));

  return (
    <div className="flex w-full max-w-[960px] flex-col items-center gap-5 rounded-card border border-line bg-surface p-5 md:p-8">
      <div role="group" aria-label="引き方を選ぶ" className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          aria-pressed={mode === "one"}
          onClick={() => { setMode("one"); setDrawn(null); }}
          className={`min-h-11 rounded-full px-5 font-bold ${mode === "one" ? "bg-primary text-white" : "border border-line bg-bg text-ink"}`}
        >
          1枚引き（今日の恋）
        </button>
        <button
          type="button"
          aria-pressed={mode === "three"}
          onClick={() => { setMode("three"); setDrawn(null); }}
          className={`min-h-11 rounded-full px-5 font-bold ${mode === "three" ? "bg-primary text-white" : "border border-line bg-bg text-ink"}`}
        >
          3枚引き（相手の気持ち）
        </button>
      </div>

      <button
        type="button"
        onClick={draw}
        className="min-h-12 rounded-full bg-primary px-8 text-lg font-extrabold text-white"
      >
        {drawn ? "もう一度引く" : "カードを引く"}
      </button>

      <div aria-live="polite" className="w-full">
        {drawn ? (
          <div className={`grid gap-5 ${drawn.length === 3 ? "md:grid-cols-3" : "mx-auto max-w-[520px]"}`}>
            {drawn.map((d, i) => (
              <article key={`${d.card.id}-${i}`} className="flex flex-col items-center gap-3 rounded-card border border-line bg-bg p-5 text-center">
                <p className="font-display font-extrabold text-primary-text">
                  {drawn.length === 3 ? THREE_CARD_POSITIONS[i].label : "今日の恋のカード"}
                </p>
                <TarotCardArt card={d.card} reversed={d.reversed} />
                <p className="font-display text-xl font-extrabold">
                  {d.card.name}
                  <span className="ml-2 text-sm font-bold text-muted">{d.reversed ? "逆位置" : "正位置"}・{d.card.keyword}</span>
                </p>
                <p className="leading-8 text-ink/90">{d.reversed ? d.card.reversed : d.card.upright}</p>
                <p className="rounded-card bg-surface px-4 py-3 leading-7">
                  <span className="font-bold text-primary-text">今日の小さな一歩：</span>
                  {d.card.action}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-center leading-8 text-muted">
            心の中で気になる人のことを思い浮かべてから、カードを引いてみてください。入力は不要で、結果はこの端末の中だけで作られます。
          </p>
        )}
      </div>
      <p className="text-center text-sm leading-7 text-muted">
        タロットは楽しみながら読む、やさしい目安です。相手の気持ちや未来を決めるものではありません。
      </p>
    </div>
  );
}
