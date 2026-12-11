"use client";

import { useEffect, useRef, useState } from "react";
import Kotori from "@/components/Kotori";
import WaxSeal from "@/components/WaxSeal";
import type { Kikkyo } from "@/lib/kikkyo";

type Props = {
  // true = no flying, no unfolding (user setting or the phone's "reduce motion")
  motionOff: boolean;
  // Known once the server has answered (the envelope turns gold for 大大吉)
  kikkyo: Kikkyo | null;
  // The letter is open (or skipped). playLetter = show the ink-writing on the result page.
  onOpen: (playLetter: boolean) => void;
};

type Phase = "flying" | "landed" | "opening";

const FLY_MS = 1600;
const OPEN_MS = 1450;

// The draw moment: ことり flies in with a 恋文, the user breaks the wax seal and the letter unfolds.
export default function LetterArrival({ motionOff, kikkyo, onOpen }: Props) {
  const [phase, setPhase] = useState<Phase>(motionOff ? "opening" : "flying");
  const sealRef = useRef<HTMLButtonElement>(null);
  const onOpenRef = useRef(onOpen);
  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    if (motionOff) {
      onOpenRef.current(false);
      return;
    }
    const t = setTimeout(() => setPhase("landed"), FLY_MS);
    return () => clearTimeout(t);
  }, [motionOff]);

  useEffect(() => {
    if (phase === "landed") sealRef.current?.focus();
    if (phase !== "opening" || motionOff) return;
    const t = setTimeout(() => onOpenRef.current(true), OPEN_MS);
    return () => clearTimeout(t);
  }, [phase, motionOff]);

  const gold = kikkyo === "daidaikichi";
  const status =
    phase === "flying"
      ? "ことりが恋文を運んでいます…"
      : phase === "landed"
        ? gold
          ? "金色の恋文が届いたよ。\n封蝋をタップしてひらいてね"
          : "恋文が届いたよ。\n封蝋をタップしてひらいてね"
        : "恋文をひらいています…";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="恋文が届きました"
      className="night-stage fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 overflow-hidden px-4"
    >
      <div className="sky opacity-80" aria-hidden="true" style={{ zIndex: 0, background: "none" }} />
      {!motionOff && phase !== "opening" && (
        <button
          type="button"
          onClick={() => onOpenRef.current(false)}
          className="tap absolute right-3 top-3 z-10 rounded-full border border-white/40 px-4 text-sm font-bold text-white hover:bg-white/10"
        >
          スキップ
        </button>
      )}

      <div className={`relative z-10 w-[260px] ${motionOff ? "" : "letter-fly-in"}`}>
        <div
          className={`absolute -right-6 -top-14 w-[92px] ${phase === "flying" ? "" : "kotori-bob"}`}
          aria-hidden="true"
        >
          <Kotori mood={phase === "flying" ? "smile" : "happy"} flying={phase === "flying"} className="h-auto w-full" />
        </div>
        <Envelope gold={gold} opening={phase === "opening" && !motionOff} />

        {phase !== "opening" ? (
          <button
            ref={sealRef}
            type="button"
            disabled={phase === "flying"}
            onClick={() => setPhase("opening")}
            aria-label="封蝋をタップしてひらく"
            className={`absolute left-1/2 top-[58%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full ${
              phase === "landed" ? "cursor-pointer" : ""
            }`}
          >
            <span className={`block h-full w-full ${phase === "landed" ? "seal-ready" : ""}`}>
              <WaxSeal />
            </span>
          </button>
        ) : (
          !motionOff && (
            <div className="pointer-events-none absolute left-1/2 top-[58%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2">
              <span className="seal-left h-full w-1/2 overflow-hidden">
                <WaxSeal />
              </span>
              <span className="seal-right flex h-full w-1/2 justify-end overflow-hidden">
                <span className="block h-full w-16 shrink-0">
                  <WaxSeal />
                </span>
              </span>
            </div>
          )
        )}
      </div>

      <p role="status" aria-live="polite" className="relative z-10 min-h-16 max-w-xs whitespace-pre-line text-center font-display text-lg font-semibold">
        {status}
      </p>
    </div>
  );
}

function Envelope({ gold, opening }: { gold: boolean; opening: boolean }) {
  const body = gold ? "#F3D58E" : "#f1e8dc";
  const front = gold ? "#EBC573" : "#F9D3DE";
  const flap = gold ? "#F7DFA3" : "#FFEFF3";
  const edge = gold ? "#C99545" : "#E7B9C6";
  return (
    <svg viewBox="0 0 260 180" className={`block h-auto w-full overflow-visible ${gold ? "gold-shine" : ""}`} aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="260" height="180" rx="10" fill={body} stroke={edge} strokeWidth="1.5" />
      {/* Open flap sits behind the paper; the closed flap covers it */}
      {opening && (
        <path
          className="flap-open"
          style={{ transformBox: "fill-box" }}
          d="M0 10 Q0 0 10 0 L250 0 Q260 0 260 10 L130 105 Z"
          fill={flap}
          stroke={edge}
          strokeWidth="1.5"
        />
      )}
      <g className={opening ? "paper-rise" : undefined} style={{ opacity: opening ? undefined : 0 }}>
        <rect x="18" y="14" width="224" height="150" rx="4" fill="#FFFDF8" stroke="#e3d4c3" />
        {[44, 68, 92, 116].map((y) => (
          <path key={y} d={`M38 ${y} L222 ${y}`} stroke="#D6305A" strokeOpacity="0.18" />
        ))}
        <path d="M40 40 C60 34 80 46 100 38" stroke="#2B1630" strokeOpacity="0.5" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
      <path d="M0 62 L130 124 L260 62 L260 170 Q260 180 250 180 L10 180 Q0 180 0 170 Z" fill={front} stroke={edge} strokeWidth="1.5" />
      {!opening && (
        <path d="M0 10 Q0 0 10 0 L250 0 Q260 0 260 10 L130 105 Z" fill={flap} stroke={edge} strokeWidth="1.5" />
      )}
    </svg>
  );
}
