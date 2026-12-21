"use client";

// Share one /kotoba/[id] message page: the Web Share sheet where the
// browser has it, otherwise copy the page URL and say so. The shared
// text is the fortune level + message; the URL is this page itself.

import { useState } from "react";
import { SendIcon } from "@/components/icons";

export default function KotobaShareButton({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // Share sheet closed (or refused): fall through to copy only when
        // the browser has no share at all is wrong here — a closed sheet
        // means the visitor changed their mind, so do nothing.
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard refused (permissions): leave the button as-is; the
      // address bar still has the URL to copy by hand.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="tap flex w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-8 text-base font-bold text-primary-text transition-colors hover:bg-soft sm:w-auto"
    >
      <SendIcon className="h-5 w-5" />
      {copied ? "リンクをコピーしました" : "この言葉をシェアする"}
    </button>
  );
}
