"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CareNote from "@/components/CareNote";
import Turnstile from "@/components/Turnstile";
import { trackEvent } from "@/lib/analytics";
import { checkNickname, NICKNAME_ERROR_TEXT } from "@/lib/ng-words";
import { NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { BODY_MAX, POSTS_PER_DAY, TITLE_MAX, VOICE_CATEGORIES, type VoiceCategory } from "@/lib/ugc";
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

type Similar = { id: number; title: string; likes: number; stage: string };

export default function VoiceForm({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const [category, setCategory] = useState<VoiceCategory>("feature");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [nickname, setNickname] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [care, setCare] = useState(false);
  const [similar, setSimilar] = useState<Similar[]>([]);

  // Similar ideas while typing the title (waits until typing stops)
  useEffect(() => {
    const q = title.trim();
    if (q.length < 3) {
      setSimilar([]);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/voice/similar?q=${encodeURIComponent(q)}`, { signal: ctl.signal })
        .then((r) => r.json() as Promise<{ ok: boolean; items?: Similar[] }>)
        .then((d) => setSimilar(d.items ?? []))
        .catch(() => {});
    }, 450);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [title]);

  const titleErr = textError(title);
  const bodyErr = textError(body);
  const nickErr = checkNickname(nickname);
  const ready = len(title) > 0 && len(body) > 0 && !titleErr && !bodyErr && !nickErr && len(title) <= TITLE_MAX && len(body) <= BODY_MAX;

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError("");
    if (needsCare(title) || needsCare(body)) {
      setCare(true);
      return;
    }
    if (!ready) {
      setError("タイトルと内容を確認してください。");
      return;
    }
    if (!token) {
      setError("ロボットではないことの確認が終わるまで少し待ってね。");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, title, body, nickname, token }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        trackEvent("ugc_submit", { kind: "voice" });
        setState("sent");
        router.refresh();
        return;
      }
      if (data.error === "care") setCare(true);
      else setError(UGC_ERROR_TEXT[data.error as UgcTextError] ?? SERVER_ERROR[data.error ?? ""] ?? SERVER_ERROR.server);
    } catch {
      setError(SERVER_ERROR.server);
    }
    setState("idle");
    setToken("");
    setResetKey((k) => k + 1);
  }

  if (state === "sent") {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 text-center">
        <p className="font-bold">ありがとう！声が届きました</p>
        <p className="text-sm text-muted">内容を確認してから公開します。公開まで少し時間がかかることがあります。</p>
        <button
          type="button"
          onClick={() => {
            setTitle("");
            setBody("");
            setToken("");
            setResetKey((k) => k + 1);
            setState("idle");
          }}
          className="tap mx-auto rounded-full border border-line bg-bg px-5 py-2 text-sm font-bold"
        >
          もうひとつ送る
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:p-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">どんな声？</legend>
        <div className="flex flex-wrap gap-2">
          {VOICE_CATEGORIES.map((c) => (
            <label
              key={c.id}
              className={`tap cursor-pointer rounded-full border px-3 py-1.5 text-sm font-bold has-[:focus-visible]:outline-2 ${
                category === c.id ? "border-primary bg-primary text-white" : "border-line bg-bg"
              }`}
            >
              <input type="radio" name="category" value={c.id} checked={category === c.id} onChange={() => setCategory(c.id)} className="sr-only" />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor="voice-title" className="font-bold">
          タイトル
        </label>
        <input
          id="voice-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例：恋みくじの言葉を保存したい"
          className={field}
          aria-invalid={!!titleErr || len(title) > TITLE_MAX}
          aria-describedby="voice-title-count"
        />
        <Counter id="voice-title-count" n={len(title)} max={TITLE_MAX} error={titleErr} />
        {similar.length > 0 && (
          <div role="status" className="mt-1 rounded-card-sm bg-soft p-3 text-sm">
            <p className="font-bold">にた声がすでにあります</p>
            <p className="text-xs text-muted">同じ気持ちなら、下の一覧で「わたしも欲しい」を押すと声が大きくなります。</p>
            <ul className="mt-2 flex flex-col gap-1">
              {similar.map((s) => (
                <li key={s.id}>
                  {/* UGC title as link text: mark it ugc/nofollow (href is our own anchor) */}
                  <a href={`#voice-${s.id}`} rel="ugc nofollow">{s.title}</a>
                  <span className="ml-2 text-xs text-muted">
                    {s.stage}・♥{s.likes}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="voice-body" className="font-bold">
          内容
        </label>
        <textarea
          id="voice-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          placeholder="どんなときに、どうなるとうれしいか教えてね"
          className={field}
          aria-invalid={!!bodyErr || len(body) > BODY_MAX}
          aria-describedby="voice-body-count"
        />
        <Counter id="voice-body-count" n={len(body)} max={BODY_MAX} error={bodyErr} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="voice-nickname" className="font-bold">
          ニックネーム<span className="ml-1 text-xs font-normal text-muted">（なくてもOK・空なら「ひみつ」）</span>
        </label>
        <input
          id="voice-nickname"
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
        <li>投稿は確認してから公開します。</li>
        <li>名前・連絡先・URL・LINE IDなど、個人がわかることは書けません。</li>
        <li>コメントやメッセージのやりとりはありません。</li>
      </ul>

      <Turnstile siteKey={siteKey} onToken={setToken} resetKey={resetKey} />

      {error && (
        <p role="alert" className="text-sm error-text">
          {error}
        </p>
      )}
      {care && <CareNote />}

      <button
        type="submit"
        disabled={state === "sending"}
        className="tap rounded-full bg-primary px-6 py-3 font-bold text-white hover:bg-primary-dark disabled:opacity-60"
      >
        {state === "sending" ? "送信中…" : "声を送る"}
      </button>
    </form>
  );
}

function textError(text: string): string {
  const e = checkUgcText(text);
  return e ? UGC_ERROR_TEXT[e] : "";
}

function Counter({ id, n, max, error }: { id: string; n: number; max: number; error: string }) {
  return (
    <p id={id} className="flex justify-between gap-2 text-xs">
      <span className="text-primary-text">{error || (n > max ? `${max}文字以内にしてね。` : "")}</span>
      <span className={n > max ? "font-bold text-primary-text" : "text-muted"}>
        {n}/{max}
      </span>
    </p>
  );
}
