"use client";

import Link from "next/link";
import CareNote from "@/components/CareNote";
import Turnstile from "@/components/Turnstile";
import { useState } from "react";
import type { ContactResponse } from "@/app/api/contact/route";
import { CONTACT_KINDS, CONTACT_LIMITS as L, type ContactKind, isEmail, needsCare } from "@/lib/contact";

const field =
  "tap w-full rounded-card-sm border bg-surface px-4 py-3 text-base text-ink placeholder:text-muted";

type Errors = Partial<Record<"message" | "email" | "agree", string>>;

export default function ContactForm({ siteKey }: { siteKey: string }) {
  const [kind, setKind] = useState<ContactKind>("usage");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [agree, setAgree] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "wait">("idle");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [care, setCare] = useState(false);

  const length = [...message.trim()].length;

  function validate(): Errors {
    const e: Errors = {};
    if (length < L.messageMin) e.message = `お問い合わせ内容を${L.messageMin}文字以上で入力してください。`;
    else if (length > L.messageMax) e.message = `お問い合わせ内容は${L.messageMax}文字以内でお願いします。`;
    if (email.trim() && !isEmail(email.trim())) e.email = "メールアドレスの形式を確認してください。";
    if (!agree) e.agree = "プライバシーポリシーへの同意が必要です。";
    return e;
  }

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = (["message", "email", "agree"] as const).find((k) => e[k]);
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    if (!token) {
      setState("wait");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, name, email, message, agree, website, token }),
      });
      const r = (await res.json()) as ContactResponse;
      if (!r.ok) throw new Error(r.error);
      setCare(needsCare(message));
      setState("sent");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setState("error");
      // Each token works once: get a new one for the next try
      setToken("");
      setResetKey((k) => k + 1);
    }
  }

  if (state === "sent") {
    return (
      <div className="mt-6 flex flex-col gap-4">
        <div role="status" className="rounded-card border border-line bg-soft p-5 text-center">
          <p className="font-bold">送信しました。ありがとうございます。</p>
          <p className="mt-2 text-sm text-muted">
            内容を確認します。{email.trim() ? "お返事が必要な場合は、入力いただいたメールアドレスにご連絡します。" : ""}
          </p>
        </div>
        {care && <CareNote />}
        <Link
          href="/"
          prefetch={false}
          className="tap flex items-center justify-center rounded-full border border-line bg-surface px-6 py-3 font-bold text-ink no-underline hover:bg-soft"
        >
          トップへ戻る
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-kind" className="font-bold">
          お問い合わせの種類
        </label>
        <select
          id="contact-kind"
          value={kind}
          onChange={(e) => setKind(e.target.value as ContactKind)}
          className={`${field} border-line`}
        >
          {CONTACT_KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-name" className="font-bold">
          お名前<span className="ml-2 text-xs font-normal text-muted">任意・ニックネーム可</span>
        </label>
        <input
          id="contact-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={L.name}
          autoComplete="nickname"
          className={`${field} border-line`}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-email" className="font-bold">
          メールアドレス<span className="ml-2 text-xs font-normal text-muted">任意・お返事が必要な場合</span>
        </label>
        <input
          id="contact-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={L.email}
          aria-invalid={!!errors.email}
          aria-describedby="contact-email-error"
          placeholder="例：name@example.com"
          className={`${field} ${errors.email ? "border-primary-text" : "border-line"}`}
        />
        <p id="contact-email-error" className="min-h-5 text-sm text-primary-text">
          {errors.email ?? ""}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className="font-bold">
          お問い合わせ内容<span className="ml-2 text-xs font-normal text-primary-text">必須</span>
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={7}
          aria-invalid={!!errors.message}
          aria-describedby="contact-message-help contact-message-error"
          className={`${field} min-h-40 ${errors.message ? "border-primary-text" : "border-line"}`}
        />
        <div className="flex justify-between gap-2 text-xs">
          <p id="contact-message-help" className="text-muted">
            削除のご依頼は、結果ページのURLも書いてください。
          </p>
          <p className={length > L.messageMax ? "text-primary-text" : "text-muted"}>
            {length}/{L.messageMax}
          </p>
        </div>
        <p id="contact-message-error" className="min-h-5 text-sm text-primary-text">
          {errors.message ?? ""}
        </p>
      </div>

      {/* Honeypot: hidden from people and screen readers; bots tend to fill every field */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">website</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="contact-agree" className="tap flex cursor-pointer items-start gap-3">
          <input
            id="contact-agree"
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            aria-describedby="contact-agree-error"
            className="mt-1 h-5 w-5 shrink-0 accent-primary"
          />
          <span>
            <Link href="/privacy" prefetch={false} target="_blank">
              プライバシーポリシー
            </Link>
            に同意して送信します
          </span>
        </label>
        <p id="contact-agree-error" className="min-h-5 text-sm text-primary-text">
          {errors.agree ?? ""}
        </p>
      </div>

      <Turnstile siteKey={siteKey} onToken={setToken} resetKey={resetKey} />

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          disabled={state === "sending"}
          className="tap w-full rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark disabled:opacity-70"
        >
          {state === "sending" ? "送信中…" : "送信する"}
        </button>
        <p role="status" className="min-h-5 text-center text-sm text-primary-text">
          {state === "error" ? "送信できませんでした。時間をおいてもう一度お試しください。" : ""}
          {state === "wait" ? "ロボットでないことの確認中です。少し待ってからもう一度お試しください。" : ""}
        </p>
      </div>
    </form>
  );
}

// Gentle note with public help lines (PRD Section 4)
