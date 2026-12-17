"use client";

import { useEffect, useState } from "react";
import { CONSENT_CHOSEN_EVENT, readConsent } from "@/lib/analytics";

// "ホーム画面に追加" card (PRD G7 / A4).
// Android Chrome: uses the browser's install prompt. iPhone Safari has no prompt,
// so it shows the two taps instead. Hidden once installed or closed (30 days).

const DISMISS_KEY = "koikoto:install-dismissed:v1";
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000;

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function recentlyDismissed(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISS_KEY) ?? 0) < DISMISS_MS;
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const [mode, setMode] = useState<"none" | "android" | "ios">("none");
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  // One prompt at a time: on a first visit the cookie banner comes first.
  // The install card only appears after that choice, plus a few seconds.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(() => setReady(true), 6000);
    };
    if (readConsent() === null) {
      const onChosen = () => start();
      window.addEventListener(CONSENT_CHOSEN_EVENT, onChosen, { once: true });
      return () => {
        window.removeEventListener(CONSENT_CHOSEN_EVENT, onChosen);
        if (timer) clearTimeout(timer);
      };
    }
    start();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return;
    const ua = navigator.userAgent;
    // Safari on iPhone/iPad (other iOS browsers cannot add to the home screen the same way)
    if (/iPhone|iPad|iPod/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Line\//.test(ua)) {
      setMode("ios");
      return;
    }
    const onPrompt = (e: Event) => {
      e.preventDefault(); // show our own card instead of the mini bar
      setDeferred(e as InstallEvent);
      setMode("android");
    };
    const onInstalled = () => setMode("none");
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "none" || !ready) return null;

  function close() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    setMode("none");
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setMode("none");
  }

  return (
    <section
      aria-labelledby="install-title"
      className="flex w-full flex-col gap-3 rounded-card border border-line bg-surface p-4 text-left"
    >
      <h2 id="install-title" className="font-bold">
        ホーム画面に追加すると、毎日ひきやすくなります
      </h2>
      {mode === "ios" ? (
        <p className="text-sm text-muted">
          画面下の共有ボタン（四角から矢印が出ているマーク）をタップして、「ホーム画面に追加」を選んでください。
        </p>
      ) : (
        <p className="text-sm text-muted">アプリのようにワンタップで開けます。通信量もほとんどかかりません。</p>
      )}
      <div className="flex gap-2">
        {mode === "android" && (
          <button
            type="button"
            onClick={install}
            className="tap flex-1 rounded-full bg-primary px-4 py-3 font-bold text-white transition-colors hover:bg-primary-dark"
          >
            ホーム画面に追加
          </button>
        )}
        <button
          type="button"
          onClick={close}
          className="tap rounded-full border border-line px-4 py-3 text-sm font-bold text-ink transition-colors hover:bg-soft"
        >
          {mode === "ios" ? "わかった" : "今はしない"}
        </button>
      </div>
    </section>
  );
}
