"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  // true = no shaking, no vibration (user setting or phone's "reduce motion")
  motionOff: boolean;
  // Called when the animation has finished
  onDone: () => void;
};

type Phase = "shake" | "stick" | "ready";

const SHAKE_MS = 1800; // PRD F3: 1.5–2 seconds
const STICK_MS = 600;
const HOLD_MS = 400;

// Short buzzes while the box shakes (Android; iPhone Safari has no vibration API)
const VIBRATION = [40, 110, 40, 110, 40, 130, 40, 150, 70];

export default function DrawAnimation({ motionOff, onDone }: Props) {
  const [phase, setPhase] = useState<Phase>(motionOff ? "ready" : "shake");
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));

    if (motionOff) {
      later(500, () => onDoneRef.current());
    } else {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(VIBRATION);
        } catch {
          // some in-app browsers throw: just skip vibration
        }
      }
      later(SHAKE_MS, () => setPhase("stick"));
      later(SHAKE_MS + STICK_MS, () => setPhase("ready"));
      later(SHAKE_MS + STICK_MS + HOLD_MS, () => onDoneRef.current());
    }

    return () => {
      timers.forEach(clearTimeout);
      if (!motionOff && typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(0);
        } catch {}
      }
    };
  }, [motionOff]);

  const stickVisible = phase !== "shake";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="恋みくじをひいています"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-bg px-4 ${
        motionOff ? "" : "animate-fade-in"
      }`}
    >
      <div className="relative flex flex-col items-center">
        <div
          className={phase === "shake" && !motionOff ? "animate-mikuji-shake" : ""}
          style={{ transformOrigin: "50% 92%" }}
        >
          <OmikujiBox stickVisible={stickVisible} animateStick={!motionOff} />
        </div>
        {/* Soft shadow under the box */}
        <div className="-mt-2 h-3 w-28 rounded-full bg-black/20" aria-hidden="true" />
      </div>

      <p role="status" aria-live="polite" className="font-display text-lg font-semibold text-ink">
        {phase === "shake" ? "みくじ箱をふっています…" : "みくじが出ました"}
      </p>
    </div>
  );
}

// Original illustration: hexagonal omikuji box with a stick coming out of the top
function OmikujiBox({ stickVisible, animateStick }: { stickVisible: boolean; animateStick: boolean }) {
  return (
    <svg
      viewBox="0 0 160 220"
      width="176"
      height="242"
      aria-hidden="true"
      focusable="false"
      className="drop-shadow-sm"
    >
      {/* Stick: drawn first so the box covers its lower part */}
      <g
        className={stickVisible && animateStick ? "animate-stick-out" : ""}
        style={{ transform: stickVisible ? undefined : "translateY(56px)" }}
      >
        <rect x="74" y="4" width="12" height="60" rx="3" fill="#E2B86B" />
        <rect x="74" y="4" width="12" height="12" rx="3" fill="#D6305A" />
      </g>

      {/* Side faces */}
      <path d="M34 50 L52 60 L52 206 L34 196 Z" fill="#43264A" />
      <path d="M126 50 L108 60 L108 206 L126 196 Z" fill="#43264A" />
      {/* Front face */}
      <rect x="52" y="60" width="56" height="146" fill="#2B1630" />
      {/* Top face with the hole */}
      <path d="M34 50 L52 40 L108 40 L126 50 L108 60 L52 60 Z" fill="#5A3460" />
      <ellipse cx="80" cy="50" rx="9" ry="4.5" fill="#160A19" />

      {/* Paper label with vertical text */}
      <rect x="63" y="76" width="34" height="96" rx="3" fill="#FFF8F5" />
      <text
        x="80"
        y="84"
        fill="#2B1630"
        fontSize="19"
        fontWeight="800"
        style={{ writingMode: "vertical-rl", fontFamily: "var(--font-display)", letterSpacing: "2px" }}
      >
        恋みくじ
      </text>

      {/* Small heart */}
      <path
        d="M80 196 C70 189 68 182 73 179 C76 177 79 179 80 181 C81 179 84 177 87 179 C92 182 90 189 80 196 Z"
        fill="#E2B86B"
      />
    </svg>
  );
}
