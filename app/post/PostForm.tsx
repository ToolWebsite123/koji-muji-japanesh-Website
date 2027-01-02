"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CareNote from "@/components/CareNote";
import Turnstile from "@/components/Turnstile";
import { trackEvent } from "@/lib/analytics";
import { checkNickname, NICKNAME_ERROR_TEXT } from "@/lib/ng-words";
import { NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { BODY_MAX, POST_MIN, POSTS_PER_DAY } from "@/lib/ugc";
import { checkUgcText, needsCare, UGC_ERROR_TEXT, type UgcTextError } from "@/lib/ugc-check";

const field = "tap w-full rounded-card-sm border border-field-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted";
const len = (s: string) => [...s.trim()].length;

const SERVER_ERROR: Record<string, string> = {
  limit: `投稿は1日${POSTS_PER_DAY}件までです。また明日（朝4時すぎ）に送ってね。`,
  rate_limited: "短い時間にたくさん送られています。少し待ってからもう一度お試しください。",
  turnstile: "確認がうまくいきませんでした。少し待ってからもう一度送ってください。",
  nickname: NICKNAME_ERROR_TEXT.ng_word,
  bad_request: "入力内容を確認してください。",
  server: "送信できませんでした。時間をおいてもう一度お試しください。",
};

export default function PostForm({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [nickname, setNickname] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "care">("idle");
  const [error, setError] = useState("");

  const n = len(body);
  // Distress words are not an "error": the post is sent privately and help is shown
  const textErr = needsCare(body) ? null : checkUgcText(body);
  const nickErr = checkNickname(nickname);

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError("");
    if (n < POST_MIN || n > BODY_MAX || textErr || nickErr) {
      setError(n < POST_MIN ? `${POST_MIN}文字以上で書いてね。` : "内容を確認してください。");
      return;
    }
    if (!token) {
      setError("ロボットではないことの確認が終わるまで少し待ってね。");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, nickname, token }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; care?: boolean };
      if (data.ok) {
        if (data.care) {
          setState("care");
          return;
        }
        trackEvent("ugc_submit", { kind: "post" });
        setState("sent");
        router.refresh();
        return;
      }
      setError(UGC_ERROR_TEXT[data.error as UgcTextError] ?? SERVER_ERROR[data.error ?? ""] ?? SERVER_ERROR.server);
    } catch {
      setError(SERVER_ERROR.server);
    }
    setState("idle");
    setToken("");
    setResetKey((k) => k + 1);
  }

  const again = () => {
    setBody("");
    setToken("");
    setResetKey((k) => k + 1);
    setState("idle");
  };

  if (state === "care") {
    return (
      <div className="flex flex-col gap-3">
        <CareNote title="書いてくれて、ありがとう" />
        <p className="text-sm text-muted">
          この投稿はみんなには公開せず、そっとしまっておきます。あなたの気持ちは、ちゃんと大切なものです。
        </p>
        <button type="button" onClick={again} className="tap mx-auto rounded-full border border-line bg-bg px-5 py-2 text-sm font-bold">
          入力画面に戻る
        </button>
      </div>
    );
  }

  if (state === "sent") {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 text-center">
        <p className="font-bold">ありがとう！恋の声が届きました</p>
        <p className="text-sm text-muted">内容を確認してから公開します。公開まで少し時間がかかることがあります。</p>
        <button type="button" onClick={again} className="tap mx-auto rounded-full border border-line bg-bg px-5 py-2 text-sm font-bold">
          もうひとつ書く
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <label htmlFor="post-body" className="font-bold">
          あなたの恋の声
        </label>
        <textarea
          id="post-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          placeholder="例：勇気を出しておはようって言えた。それだけで一日うれしかった。"
          className={field}
          aria-invalid={!!textErr || n > BODY_MAX}
          aria-describedby="post-body-count"
        />
        <p id="post-body-count" className="flex justify-between gap-2 text-xs">
          <span className="text-primary-text">{textErr ? UGC_ERROR_TEXT[textErr] : n > BODY_MAX ? `${BODY_MAX}文字以内にしてね。` : ""}</span>
          <span className={n > BODY_MAX ? "font-bold text-primary-text" : "text-muted"}>
            {n}/{BODY_MAX}
          </span>
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="post-nickname" className="font-bold">
          ニックネーム<span className="ml-1 text-xs font-normal text-muted">（なくてもOK・空なら「ひみつ」）</span>
        </label>
        <input
          id="post-nickname"
          value={nickname}
          maxLength={NICKNAME_INPUT_MAX_LENGTH}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="ひみつ"
          autoComplete="nickname"
          className={field}
          aria-invalid={!!nickErr}
        />
        {nickErr && <p className="text-sm error-text">{NICKNAME_ERROR_TEXT[nickErr]}</p>}
      </div>

      <ul className="list-disc pl-5 text-xs text-muted">
        <li>投稿は確認してから、名前なしで公開します。</li>
        <li>相手や自分がわかる名前・学校・会社・連絡先・URL・LINE IDは書けません。</li>
        <li>コメントやメッセージのやりとりはありません。</li>
      </ul>

      <Turnstile siteKey={siteKey} onToken={setToken} resetKey={resetKey} />

      {error && (
        <p role="alert" className="text-sm error-text">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "sending"}
        className="tap rounded-full bg-primary px-6 py-3 font-bold text-white hover:bg-primary-dark disabled:opacity-60"
      >
        {state === "sending" ? "送信中…" : "恋の声を送る"}
      </button>
    </form>
  );
}
