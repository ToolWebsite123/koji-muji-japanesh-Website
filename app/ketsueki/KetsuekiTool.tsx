"use client";

// 血液型相性 tool: pick two blood types, read the pair result.
// Nothing is sent or saved.

import { useState } from "react";
import { BLOOD_TYPES, ketsuekiResult, type BloodType } from "@/lib/ketsueki";

function Picker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: BloodType | null;
  onChange: (v: BloodType) => void;
}) {
  return (
    <fieldset className="flex flex-col items-center gap-2">
      <legend className="mb-1 text-sm font-bold">{label}</legend>
      <div className="flex gap-2" role="group" aria-label={label}>
        {BLOOD_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={value === t}
            onClick={() => onChange(t)}
            className={`tap min-h-11 min-w-16 whitespace-nowrap rounded-full border px-4 py-2 font-display text-lg font-extrabold transition-colors ${
              value === t ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:bg-soft"
            }`}
          >
            {t}型
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function KetsuekiTool() {
  const [mine, setMine] = useState<BloodType | null>(null);
  const [theirs, setTheirs] = useState<BloodType | null>(null);
  const result = mine && theirs ? ketsuekiResult(mine, theirs) : null;

  return (
    <section aria-labelledby="ketsueki-tool" className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-5 rounded-card-lg border border-line bg-surface p-6">
      <h2 id="ketsueki-tool" className="font-display text-lg font-extrabold">
        ふたりの血液型を選んでください
      </h2>
      <div className="flex flex-wrap items-start justify-center gap-6">
        <Picker label="あなたの血液型" value={mine} onChange={setMine} />
        <Picker label="相手の血液型" value={theirs} onChange={setTheirs} />
      </div>
      <div aria-live="polite" className="w-full">
        {result ? (
          <div className="letter-paper flex flex-col items-center gap-3 rounded-card border border-line px-5 py-6 text-center">
            <p className="font-display text-2xl font-extrabold text-primary-text">
              {mine}型 × {theirs}型 <span aria-label={`相性の目安 ${result.mark}`}>{result.mark}</span>
            </p>
            <p className="font-display text-lg font-extrabold">{result.title}</p>
            <p className="text-sm leading-7">{result.text}</p>
            <p className="text-sm">
              <span className="font-bold text-primary-text">小さなヒント：</span>
              {result.tip}
            </p>
          </div>
        ) : (
          <p className="text-center text-sm text-muted">ふたりの血液型を選ぶと、相性の読みものが表示されます。</p>
        )}
      </div>
      <p className="text-center text-xs text-muted">
        血液型で性格や相性が決まるわけではありません。会話のきっかけとして楽しんでください。選んだ血液型は送信も保存もされません。
      </p>
    </section>
  );
}
