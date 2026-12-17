"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  type ConsentChoice,
  CONSENT_CHOSEN_EVENT,
  consentPayload,
  ensureGtag,
  isValidGaId,
  OPEN_CONSENT_EVENT,
  openConsentBanner,
  readConsent,
  saveConsent,
  trackEvent,
} from "@/lib/analytics";

export function ConsentSettingsButton() {
  return (
    <button
      type="button"
      onClick={openConsentBanner}
      className="tap flex items-center text-sm text-muted-2 underline-offset-4 hover:text-primary-text hover:underline"
    >
      Cookie・解析の設定
    </button>
  );
}

export default function ConsentAndAnalytics({ gaId }: { gaId: string }) {
  // undefined = not mounted yet (avoids SSR mismatch), null = needs user choice
  const [choice, setChoice] = useState<ConsentChoice | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const gtagLoaded = useRef(false);
  const configured = useRef(false);

  const validGaId = isValidGaId(gaId) ? gaId.trim() : null;

  useEffect(() => {
    const gtag = ensureGtag();
    const stored = readConsent();
    gtag("consent", "default", consentPayload(stored));
    setChoice(stored);
    setOpen(stored === null);

    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpen);
  }, []);

  // Load Google Analytics script only when Measurement ID is set AND user consented
  useEffect(() => {
    if (choice !== "accepted" || !validGaId || gtagLoaded.current) return;
    gtagLoaded.current = true;
    const gtag = ensureGtag();
    if (!configured.current) {
      configured.current = true;
      gtag("js", new Date());
      gtag("config", validGaId, { anonymize_ip: true });
    }
    const existing = document.getElementById("koikoto-ga4");
    if (!existing) {
      const s = document.createElement("script");
      s.id = "koikoto-ga4";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(validGaId)}`;
      document.head.appendChild(s);
    }
  }, [choice, validGaId]);

  function handleChoice(next: ConsentChoice) {
    saveConsent(next);
    setChoice(next);
    setOpen(false);
    const gtag = ensureGtag();
    gtag("consent", "update", consentPayload(next));
    trackEvent("ad_consent", { choice: next });
    window.dispatchEvent(new CustomEvent(CONSENT_CHOSEN_EVENT));
  }

  if (!open || choice === undefined) return null;

  return (
    <div
      role="dialog"
      aria-label="アクセス解析とCookieの設定"
      className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-3 md:bottom-4"
    >
      <div className="mx-auto flex max-w-[480px] flex-col gap-2.5 rounded-card-lg border border-line bg-surface p-3.5 shadow-lg">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-bold text-ink">アクセス解析・Cookieのご利用について</p>
          <p className="text-xs leading-relaxed text-muted">
            サービスの改善や今後の運営のため、Google Analytics による利用状況の計測を行います。ニックネームなどの個人情報は送信しません。詳しくは
            <Link href="/external" prefetch={false} className="mx-1 text-primary-text underline underline-offset-2">
              外部送信ポリシー
            </Link>
            ・
            <Link href="/privacy" prefetch={false} className="mx-1 text-primary-text underline underline-offset-2">
              プライバシーポリシー
            </Link>
            をご覧ください。
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="tap rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-soft"
          >
            同意しない
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="tap rounded-full bg-primary px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-primary-dark"
          >
            同意する
          </button>
        </div>
      </div>
    </div>
  );
}
