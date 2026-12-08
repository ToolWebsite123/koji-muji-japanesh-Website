"use client";

import { useEffect, useRef, useState } from "react";
import { ChatIcon, DownloadIcon, ImageIcon, PhoneIcon, SendIcon } from "@/components/icons";
import { trackEvent } from "@/lib/analytics";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { makeShareImage, type ShareImageData, type ShareImageKind } from "@/lib/share-image";

type Props = { slug: string; image: Omit<ShareImageData, "host"> };

const HASHTAG = "恋ことみくじ";

const FILE_NAME: Record<ShareImageKind, string> = {
  story: "koikoto-mikuji-story.png",
  wallpaper: "koikoto-mikuji-wallpaper.png",
};

const TITLE: Record<ShareImageKind, string> = {
  story: "ストーリー用の画像",
  wallpaper: "待ち受け画像",
};

const btn =
  "tap flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 py-3 text-sm font-bold text-ink transition-colors hover:bg-soft disabled:opacity-60";

export default function ShareButtons({ slug, image }: Props) {
  const [origin, setOrigin] = useState("");
  const [busy, setBusy] = useState<ShareImageKind | null>(null);
  const [preview, setPreview] = useState<{ kind: ShareImageKind; url: string; file: File } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => setOrigin(window.location.origin), []);

  const url = `${origin}/result/${slug}`;
  const message = `今日の恋みくじは「${KIKKYO_LABEL[image.kikkyo]}」でした。`;
  const lineHref = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`;
  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(message)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(HASHTAG)}`;

  async function openImage(kind: ShareImageKind) {
    setBusy(kind);
    setError(false);
    try {
      const blob = await makeShareImage(kind, { ...image, host: window.location.host });
      const file = new File([blob], FILE_NAME[kind], { type: "image/png" });
      setPreview({ kind, url: URL.createObjectURL(blob), file });
      if (kind === "story") trackEvent("share_click", { channel: "insta" });
    } catch {
      setError(true);
    } finally {
      setBusy(null);
    }
  }

  function closePreview() {
    if (preview) URL.revokeObjectURL(preview.url);
    setPreview(null);
  }

  return (
    <section aria-labelledby="share-title" className="flex flex-col gap-3">
      <h2 id="share-title" className="text-center text-base font-bold">
        結果をシェアする
      </h2>
      <div className="grid grid-cols-2 gap-3">
        <a
          href={lineHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("share_click", { channel: "line" })}
          className={btn}
          aria-disabled={!origin}
        >
          <ChatIcon className="h-5 w-5 text-[#06C755]" />
          LINEで送る
        </a>
        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("share_click", { channel: "x" })}
          className={btn}
          aria-disabled={!origin}
        >
          <SendIcon className="h-5 w-5" />
          Xでポスト
        </a>
        <button type="button" className={btn} onClick={() => openImage("story")} disabled={busy !== null}>
          <ImageIcon className="h-5 w-5 text-primary" />
          {busy === "story" ? "作成中…" : "ストーリー画像"}
        </button>
        <button type="button" className={btn} onClick={() => openImage("wallpaper")} disabled={busy !== null}>
          <PhoneIcon className="h-5 w-5 text-primary" />
          {busy === "wallpaper" ? "作成中…" : "待ち受け画像"}
        </button>
      </div>
      <p role="status" className="min-h-5 text-center text-sm text-primary-text">
        {error ? "画像を作れませんでした。もう一度お試しください。" : ""}
      </p>
      {preview && <ImagePreview preview={preview} onClose={closePreview} />}
    </section>
  );
}

function ImagePreview({
  preview,
  onClose,
}: {
  preview: { kind: ShareImageKind; url: string; file: File };
  onClose: () => void;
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
    setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [preview.file] }));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  async function share() {
    try {
      await navigator.share({ files: [preview.file] });
      if (preview.kind === "wallpaper") trackEvent("wallpaper_download", { template: "default" });
    } catch {
      // user closed the share sheet: nothing to do
    }
  }

  function recordDownload() {
    if (preview.kind === "wallpaper") trackEvent("wallpaper_download", { template: "default" });
    else trackEvent("share_click", { channel: "download" });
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
          {TITLE[preview.kind]}
        </h3>
        {/* Plain <img>: the picture is a local blob, not a file on the server */}
        <img
          src={preview.url}
          alt={`${TITLE[preview.kind]}のプレビュー`}
          className="mx-auto max-h-[52vh] w-auto rounded-card-sm border border-line"
        />
        <p className="text-center text-xs text-muted">保存できないときは、画像を長押しして保存してね。</p>
        <div className="grid grid-cols-2 gap-3">
          {canShare ? (
            <button type="button" onClick={share} className={`${btn} col-span-2 border-primary bg-primary text-white hover:bg-primary-dark`}>
              <SendIcon className="h-5 w-5" />
              アプリでシェア・保存
            </button>
          ) : null}
          <a href={preview.url} download={preview.file.name} onClick={recordDownload} className={btn}>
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
