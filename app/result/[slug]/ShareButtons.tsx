"use client";

import { useEffect, useState } from "react";
import { ChatIcon, ImageIcon, PhoneIcon, SendIcon } from "@/components/icons";
import ImagePreview from "@/components/ImagePreview";
import { trackEvent } from "@/lib/analytics";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import {
  makeShareImage,
  WALLPAPER_THEMES,
  type ShareImageData,
  type ShareImageKind,
  type WallpaperTheme,
} from "@/lib/share-image";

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
  const [preview, setPreview] = useState<{ kind: ShareImageKind; url: string; file: File; theme: WallpaperTheme } | null>(null);
  const [error, setError] = useState(false);
  // Privacy-safe defaults: nickname hidden, date shown; user can change both
  const [hideName, setHideName] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [wallpaperTheme, setWallpaperTheme] = useState<WallpaperTheme>("night");

  useEffect(() => setOrigin(window.location.origin), []);

  const url = `${origin}/result/${slug}`;
  const message = `今日の恋みくじは「${KIKKYO_LABEL[image.kikkyo]}」でした。`;
  const lineHref = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`;
  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(message)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(HASHTAG)}`;

  async function openImage(kind: ShareImageKind) {
    setBusy(kind);
    setError(false);
    try {
      const blob = await makeShareImage(kind, { ...image, hideName, showDate, wallpaperTheme, host: window.location.host });
      const file = new File([blob], FILE_NAME[kind], { type: "image/png" });
      setPreview({ kind, url: URL.createObjectURL(blob), file, theme: wallpaperTheme });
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
      <fieldset className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
        <legend className="sr-only">画像に入れるもの</legend>
        {image.name && (
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={hideName} onChange={(e) => setHideName(e.target.checked)} className="h-5 w-5 accent-[#590d22]" />
            ニックネームを隠す
          </label>
        )}
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={showDate} onChange={(e) => setShowDate(e.target.checked)} className="h-5 w-5 accent-[#590d22]" />
          日付を入れる
        </label>
      </fieldset>
      <fieldset className="flex flex-wrap items-center justify-center gap-2 text-sm">
        <legend className="sr-only">待ち受け画像のデザイン</legend>
        <span aria-hidden="true" className="text-muted">待ち受けのデザイン</span>
        {WALLPAPER_THEMES.map((t) => (
          <label
            key={t.id}
            className={`tap relative flex cursor-pointer items-center rounded-full border px-4 py-2 font-bold transition-colors ${
              wallpaperTheme === t.id
                ? "border-primary bg-soft text-primary-text"
                : "border-line bg-surface text-ink hover:bg-soft"
            }`}
          >
            <input
              type="radio"
              name="wallpaper-theme"
              value={t.id}
              checked={wallpaperTheme === t.id}
              onChange={() => setWallpaperTheme(t.id)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            {t.label}
          </label>
        ))}
      </fieldset>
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
      {preview && (
        <ImagePreview
          title={TITLE[preview.kind]}
          url={preview.url}
          file={preview.file}
          onClose={closePreview}
          onSaved={() => {
            if (preview.kind === "wallpaper") trackEvent("wallpaper_download", { template: preview.theme });
            else trackEvent("share_click", { channel: "download" });
          }}
        />
      )}
    </section>
  );
}
