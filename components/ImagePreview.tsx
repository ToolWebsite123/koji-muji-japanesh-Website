"use client";

// Preview of an image made in the browser, with share (phones) and download buttons.

import { useEffect, useRef, useState } from "react";
import { DownloadIcon, SendIcon } from "@/components/icons";

const btn =
  "tap flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 py-3 text-sm font-bold text-ink transition-colors hover:bg-soft disabled:opacity-60";

export default function ImagePreview({
  title,
  url,
  file,
  onClose,
  onSaved,
}: {
  title: string;
  url: string;
  file: File;
  onClose: () => void;
  onSaved?: (how: "share" | "download") => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
    // Phones: the share sheet can send the image to Instagram or save it to Photos
    setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [file] }));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [file]);

  async function share() {
    try {
      await navigator.share({ files: [file] });
      onSaved?.("share");
    } catch {
      // user closed the share sheet: nothing to do
    }
  }

  return (
    // Backdrop click closes; keyboard users close with Escape (window listener above)
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-full w-full max-w-[400px] flex-col gap-3 overflow-y-auto rounded-card-lg bg-surface p-4">
        <h3 id="preview-title" className="text-center font-bold">
          {title}
        </h3>
        {/* Plain <img>: the picture is a local blob, not a file on the server */}
        <img src={url} alt={`${title}のプレビュー`} className="mx-auto max-h-[52vh] w-auto rounded-card-sm border border-line" />
        <p className="text-center text-xs text-muted">保存できないときは、画像を長押しして保存してね。</p>
        <div className="grid grid-cols-2 gap-3">
          {canShare ? (
            <button type="button" onClick={share} className={`${btn} col-span-2 border-primary bg-primary text-white hover:bg-primary-dark`}>
              <SendIcon className="h-5 w-5" />
              アプリでシェア・保存
            </button>
          ) : null}
          <a href={url} download={file.name} onClick={() => onSaved?.("download")} className={btn}>
            <DownloadIcon className="h-5 w-5" />
            ダウンロード
          </a>
          <button ref={closeRef} type="button" onClick={onClose} className={btn}>
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
