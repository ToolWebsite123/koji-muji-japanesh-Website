"use client";

import { useEffect, useState } from "react";
import { ImageIcon } from "@/components/icons";
import ImagePreview from "@/components/ImagePreview";
import KikkyoIcon from "@/components/KikkyoIcon";
import Kotori from "@/components/Kotori";
import { trackEvent } from "@/lib/analytics";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { drawShinnen, MONTH_MARK, parseShinnenSaved, shinnenYear, SHINNEN_STORE, type ShinnenPool, type ShinnenResult } from "@/lib/shinnen";
import { makeShinnenImage } from "@/lib/shinnen-image";

type Phase = "intro" | "opening" | "result";

const btn =
  "tap flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-bold text-primary-text hover:bg-soft";

// One 新年恋みくじ per year on this device. The seed is kept in localStorage, so the
// same fortune comes back on every visit this year (nothing is sent to the server).
export default function ShinnenApp({ pools }: { pools: ShinnenPool[] }) {
  // /shinnen is prerendered, so the pool for the build year (and the next
  // one) is baked in; the browser picks the pool for the real current year.
  const [pool, setPool] = useState<ShinnenPool>(pools[0]);
  useEffect(() => {
    const year = shinnenYear();
    const match = pools.find((candidate) => candidate.year === year);
    if (match && match.year !== pool.year) setPool(match);
    // Only on mount: the year cannot change while the page is open in practice
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Intro first (also in the server HTML); a saved result for this year replaces it after load
  const [phase, setPhase] = useState<Phase>("intro");
  const [result, setResult] = useState<ShinnenResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(null);

  useEffect(() => {
    let saved = null;
    try {
      saved = parseShinnenSaved(localStorage.getItem(SHINNEN_STORE));
    } catch {
      // storage off: draw anyway, it just won't be remembered
    }
    if (saved && saved.year === pool.year) {
      setResult(drawShinnen(pool, saved.seed));
      setPhase("result");
    }
  }, [pool]);

  function draw() {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0] & 0x7fffffff;
    try {
      localStorage.setItem(SHINNEN_STORE, JSON.stringify({ year: pool.year, seed }));
    } catch {
      // not saved
    }
    setResult(drawShinnen(pool, seed));
    const fast = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (fast) setPhase("result");
    else {
      setPhase("opening");
      window.setTimeout(() => setPhase("result"), 1600);
    }
  }

  async function makeImage() {
    if (!result) return;
    setBusy(true);
    setImgError(false);
    try {
      const blob = await makeShinnenImage(result, window.location.host);
      setPreview({ url: URL.createObjectURL(blob), file: new File([blob], `koikoto-shinnen-${pool.year}.png`, { type: "image/png" }) });
    } catch {
      setImgError(true);
    } finally {
      setBusy(false);
    }
  }

  if (phase === "intro")
    return (
      <div className="shinnen-card flex flex-col items-center gap-5 rounded-card-lg p-8 text-center">
        <Kotori mood="happy" carry="gold-letter" className="kotori-bob h-24 w-28" />
        <p className="text-sm">
          {pool.year}年のあなたの恋を、ことりが一通の恋文にしました。
          <br />
          一年にひとつだけ引ける、特別な恋みくじです。
        </p>
        <button
          type="button"
          onClick={draw}
          className="tap rounded-full bg-[#e2b86b] px-10 py-3 font-display text-lg font-extrabold text-[#2a0710] shadow-[0_8px_24px_rgba(226,184,107,0.35)] hover:bg-[#f3d58e]"
        >
          新年恋みくじをひく
        </button>
      </div>
    );

  if (phase === "opening" || !result)
    return (
      <div role="status" className="shinnen-card flex min-h-64 flex-col items-center justify-center gap-4 rounded-card-lg p-8 text-center">
        <Kotori mood="surprised" carry="gold-letter" flying className="h-24 w-28" />
        <p className="font-bold">金色の恋文をひらいています…</p>
      </div>
    );

  const m = result.main;
  return (
    <div className="flex flex-col gap-6">
      <article aria-labelledby="shinnen-level" className="shinnen-card letter-unfold flex flex-col items-center gap-5 rounded-card-lg px-6 py-8 text-center">
        <p className="font-display text-sm tracking-[0.3em] text-[#f3d58e]">謹賀新年</p>
        <p className="font-display text-5xl font-extrabold text-[#e2b86b]">{result.year}</p>
        <h2 id="shinnen-level" className="inline-flex items-center gap-2 rounded-full bg-[#e2b86b] px-6 py-2 text-2xl font-extrabold text-[#2a0710]">
          <span className="rounded-full bg-white/85 p-1">
            <KikkyoIcon kikkyo={m.kikkyo} className="h-5 w-5" />
          </span>
          {KIKKYO_LABEL[m.kikkyo]}
        </h2>
        <div className="letter-paper w-full rounded-card border border-line px-5 py-6">
          <p className="flex flex-col gap-1 font-display text-xl font-extrabold leading-relaxed">
            {m.text.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
          <p className="mt-4 text-sm">
            <span className="font-bold text-primary-text">次の一歩：</span>
            {m.next}
          </p>
        </div>
        <p className="text-sm">
          恋の追い風月は <strong className="text-[#f3d58e]">{result.bestMonths.map((x) => `${x}月`).join("・")}</strong>
        </p>
      </article>

      <section aria-labelledby="months" className="flex flex-col gap-3">
        <h2 id="months" className="text-center text-xl font-extrabold">
          {result.year}年 12か月の恋ごよみ
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2">
          {result.months.map((mo) => (
            <li
              key={mo.month}
              className={`flex flex-col gap-1 rounded-card border p-4 ${mo.mark === "best" ? "border-[#c99545] bg-soft" : "border-line bg-surface"}`}
            >
              <p className="flex items-center justify-between">
                <span className="font-display text-lg font-extrabold">{mo.month}月</span>
                <span className="text-sm font-bold text-primary-text">
                  <span aria-hidden="true">{MONTH_MARK[mo.mark].sign} </span>
                  {MONTH_MARK[mo.mark].label}
                </span>
              </p>
              <p className="text-sm">{mo.theme}</p>
              <p className="text-sm text-muted">ことりのひとこと：{mo.tip}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="shinnen-share" className="flex flex-col gap-3">
        <h2 id="shinnen-share" className="text-center font-bold">
          新年の画像にする
        </h2>
        <button type="button" onClick={makeImage} disabled={busy} className={btn}>
          <ImageIcon className="h-5 w-5 text-primary" />
          {busy ? "作成中…" : "シェア用の画像を作る"}
        </button>
        <p role="status" className="min-h-5 text-center text-sm text-primary-text">
          {imgError ? "画像を作れませんでした。もう一度お試しください。" : ""}
        </p>
        <p className="text-center text-xs text-muted">新年恋みくじは一年にひとつ。この端末に保存されていて、また見に来られます。</p>
      </section>

      {preview && (
        <ImagePreview
          title="新年恋みくじの画像"
          url={preview.url}
          file={preview.file}
          onClose={() => {
            URL.revokeObjectURL(preview.url);
            setPreview(null);
          }}
          onSaved={() => trackEvent("share_click", { channel: "download" })}
        />
      )}
    </div>
  );
}
