"use client";

// Stamp-style share image (Phase B): pick one of six original phrases and
// make a free 切手風 PNG in the browser (lib/stamp-image), then preview,
// share or download it via the shared ImagePreview dialog. No login, no
// server cost, and no nickname is ever drawn on the image.

import { useEffect, useRef, useState } from "react";
import ImagePreview from "@/components/ImagePreview";
import type { Kikkyo } from "@/lib/kikkyo";
import {
  STAMP_PHRASES,
  makeStampImage,
  stampFileName,
  type StampPhraseId,
} from "@/lib/stamp-image";

export default function StampShare({
  kikkyo,
  dateLabel,
  initialPhraseId = STAMP_PHRASES[0].id,
  className,
}: {
  kikkyo?: Kikkyo | null;
  dateLabel?: string | null; // e.g. "1月1日（金）"; omit to hide the date
  initialPhraseId?: StampPhraseId;
  className?: string;
}) {
  const [phraseId, setPhraseId] = useState<StampPhraseId>(initialPhraseId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(null);
  const previewUrl = useRef<string | null>(null);

  // Revoke the blob URL when the preview closes or the component unmounts.
  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  function closePreview() {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = null;
    setPreview(null);
  }

  async function make() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const blob = await makeStampImage({
        phraseId,
        kikkyo: kikkyo ?? null,
        dateLabel: dateLabel ?? null,
        host: window.location.host,
      });
      const url = URL.createObjectURL(blob);
      previewUrl.current = url;
      setPreview({ url, file: new File([blob], stampFileName(phraseId), { type: "image/png" }) });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="stamp-share-title" className={className}>
      <h2 id="stamp-share-title" className="font-display text-xl font-extrabold text-ink">
        スタンプ風シェア画像
      </h2>
      <p className="mt-1 text-sm text-muted">
        好きな言葉を選んで、切手みたいな画像を作れます。無料・登録なし、名前は入りません。
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="スタンプの言葉を選ぶ">
        {STAMP_PHRASES.map((phrase) => {
          const selected = phrase.id === phraseId;
          return (
            <button
              key={phrase.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setPhraseId(phrase.id)}
              className={`tap rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                selected
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-surface text-ink hover:bg-soft"
              }`}
            >
              {phrase.text}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={make}
        disabled={busy}
        className="tap mt-4 flex w-full items-center justify-center rounded-full border border-primary bg-primary px-8 py-3 text-base font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60 sm:w-auto"
      >
        {busy ? "作っています…" : "スタンプ画像を作る"}
      </button>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-bold text-error">
          画像を作れませんでした。もう一度試してね。
        </p>
      ) : null}

      {preview ? (
        <ImagePreview title="スタンプ風シェア画像" url={preview.url} file={preview.file} onClose={closePreview} />
      ) : null}
    </section>
  );
}
