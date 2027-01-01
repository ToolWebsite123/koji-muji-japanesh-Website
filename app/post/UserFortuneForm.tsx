"use client";

// みんなの恋ことば submission form (the fortune tab on /post). The
// message starts pending; the owner approves it in /admin before it is
// public on /kotoba and its own /kotoba/u<id> page. Rules are checked
// here for instant feedback and repeated on the server.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import CareNote from "@/components/CareNote";
import Turnstile from "@/components/Turnstile";
import { trackEvent } from "@/lib/analytics";
import { KIKKYO_LABEL, KIKKYO_ORDER, type Kikkyo } from "@/lib/kikkyo";
import { checkNickname, NICKNAME_ERROR_TEXT } from "@/lib/ng-words";
import { charCount, NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { checkUgcText, needsCare, UGC_ERROR_TEXT, type UgcTextError } from "@/lib/ugc-check";
import {
  checkUserFortuneBody,
  hasGuaranteeWording,
  normalizeUserFortuneBody,
  USER_FORTUNE_BODY_ERROR_TEXT,
  USER_FORTUNE_GENDER_SUITS,
  USER_FORTUNE_MAX,
  USER_FORTUNE_MAX_SITUATIONS,
  USER_FORTUNE_SITUATIONS,
  USER_FORTUNES_PER_DAY,
  type UserFortuneGenderSuit,
} from "@/lib/user-fortune";

const field = "tap w-full rounded-card-sm border border-field-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted";

const SERVER_ERROR: Record<string, string> = {
  limit: `恋ことばは1日${USER_FORTUNES_PER_DAY}件までです。また明日（朝4時すぎ）に送ってね。`,
  pending_limit: "確認中の恋ことばが5件あります。公開・見送りが決まるまで待ってね。",
  queue_full: "いま確認待ちの恋ことばがいっぱいです。少し待ってから送ってね。",
  duplicate: "同じ言葉がもう届いています。別の言葉を考えてみてね。",
  rate_limited: "少し待ってからもう一度送ってください。",
  turnstile: "確認がうまくいきませんでした。少し待ってからもう一度送ってください。",
  nickname: NICKNAME_ERROR_TEXT.ng_word,
  bad_request: "入力内容を確認してください。",
  server: "送信できませんでした。時間をおいてもう一度お試しください。",
};

export default function UserFortuneForm({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [nickname, setNickname] = useState("");
  const [level, setLevel] = useState<Kikkyo>("kichi");
  const [situations, setSituations] = useState<string[]>([]);
  const [genderSuit, setGenderSuit] = useState<UserFortuneGenderSuit>("everyone");
  const [agree, setAgree] = useState(false);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "care">("idle");
  const [error, setError] = useState("");

  const normalized = normalizeUserFortuneBody(body);
  const n = charCount(normalized.replace(/\n/g, ""));
  const bodyErr = body.trim() === "" ? null : checkUserFortuneBody(body);
  const textErr = needsCare(body) ? null : checkUgcText(body);
  const nickErr = checkNickname(nickname);
  const guarantee = hasGuaranteeWording(body);

  function toggleSituation(id: string) {
    setSituations((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : prev.length >= USER_FORTUNE_MAX_SITUATIONS ? prev : [...prev, id],
    );
  }

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError("");
    if (bodyErr || textErr || nickErr || !agree) {
      setError(!agree ? "ルールを読んで、チェックを入れてね。" : "内容を確認してください。");
      return;
    }
    if (!token) {
      setError("ロボットではないことの確認が終わるまで少し待ってね。");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/user-fortune", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, nickname, level, situations, genderSuit, agree, token }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; care?: boolean };
      if (data.ok) {
        if (data.care) {
          setState("care");
          return;
        }
        trackEvent("ugc_submit", { kind: "kotoba" });
        setState("sent");
        router.refresh();
        return;
      }
      setError(
        UGC_ERROR_TEXT[data.error as UgcTextError] ??
          USER_FORTUNE_BODY_ERROR_TEXT[data.error as keyof typeof USER_FORTUNE_BODY_ERROR_TEXT] ??
          SERVER_ERROR[data.error ?? ""] ??
          SERVER_ERROR.server,
      );
    } catch {
      setError(SERVER_ERROR.server);
    }
    setState("idle");
    setToken("");
    setResetKey((k) => k + 1);
  }

  const again = () => {
    setBody("");
    setSituations([]);
    setAgree(false);
    setToken("");
    setResetKey((k) => k + 1);
    setState("idle");
  };

  if (state === "care") {
    return (
      <div className="flex flex-col gap-3">
        <CareNote title="書いてくれて、ありがとう" />
        <p className="text-sm text-muted">この言葉はみんなには公開せず、そっとしまっておきます。あなたの気持ちは、ちゃんと大切なものです。</p>
        <button type="button" onClick={again} className="tap mx-auto rounded-full border border-line bg-bg px-5 py-2 text-sm font-bold">
          入力画面に戻る
        </button>
      </div>
    );
  }

  if (state === "sent") {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 text-center">
        <p className="font-bold">ありがとう！恋ことばが届きました</p>
        <p className="text-sm text-muted">
          運営者が確認してから公開します。公開された言葉は
          <Link href="/kotoba#minna-no-kotoba" className="font-bold text-primary-text underline underline-offset-4">
            みんなの恋ことば
          </Link>
          に並び、言葉ごとのページもできます。
        </p>
        <button type="button" onClick={again} className="tap mx-auto rounded-full border border-line bg-bg px-5 py-2 text-sm font-bold">
          もうひとつ書く
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:p-5">
      <div className="rounded-card-sm bg-soft p-3 text-sm">
        <p className="font-bold">送る前に読んでね（投稿ルール）</p>
        <ul className="mt-1 list-disc pl-5 text-xs leading-5 text-muted">
          <li>自分で考えた、オリジナルの言葉だけを送ってください。歌詞・本・SNS・ほかのサイトの文章のコピーはできません。</li>
          <li>本名・学校名・住所・電話番号などの個人情報は書かないでください。実在する人の名前も書けません。</li>
          <li>URL・メールアドレス・LINEやSNSのID、連絡先の交換をよびかける言葉は書けません。</li>
          <li>だれかを傷つける言葉、悪口、差別する言葉は書けません。中学生・高校生が読んでも安心な言葉にしてください。</li>
          <li>「必ず叶う」「絶対にうまくいく」のような、未来を約束する言葉は避けてください。病気やお金についての断定も書けません。</li>
          <li>言葉は運営者が確認してから公開します。ルールに合わない言葉は公開しないことがあります。公開された言葉は、みんなが見られます。</li>
          <li>送れるのは1つの端末から1日{USER_FORTUNES_PER_DAY}件までです。同じ言葉をくり返し送らないでください。</li>
          <li>公開された言葉を消してほしいときは、お問い合わせフォームから、言葉の内容と送ったおおよその日時を教えてください。</li>
        </ul>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="fortune-body" className="font-bold">
          あなたの恋ことば<span className="ml-1 text-xs font-normal text-muted">（3行まで・全部で{USER_FORTUNE_MAX}文字まで）</span>
        </label>
        <textarea
          id="fortune-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder={"例：目が合う回数は\n偶然だけじゃない\n今日は笑顔でいて"}
          className={field}
          aria-invalid={!!bodyErr || !!textErr}
          aria-describedby="fortune-body-count"
        />
        <p id="fortune-body-count" className="flex justify-between gap-2 text-xs">
          <span className="text-primary-text">
            {textErr ? UGC_ERROR_TEXT[textErr] : bodyErr ? USER_FORTUNE_BODY_ERROR_TEXT[bodyErr] : guarantee ? "未来を約束する言葉は避けてね。" : ""}
          </span>
          <span className={n > USER_FORTUNE_MAX ? "font-bold text-primary-text" : "text-muted"}>
            {n}/{USER_FORTUNE_MAX}
          </span>
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-bold">運勢の結果</legend>
        <div className="flex flex-wrap gap-2">
          {KIKKYO_ORDER.map((k) => (
            <label
              key={k}
              className={`tap flex cursor-pointer items-center rounded-full border px-4 text-sm font-bold ${
                level === k ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink"
              }`}
            >
              <input
                type="radio"
                name="fortune-level"
                value={k}
                checked={level === k}
                onChange={() => setLevel(k)}
                className="sr-only"
              />
              {KIKKYO_LABEL[k]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-bold">
          合いやすい恋の状況<span className="ml-1 text-xs font-normal text-muted">（{USER_FORTUNE_MAX_SITUATIONS}つまで・選ばなければみんなへ）</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {USER_FORTUNE_SITUATIONS.map((s) => {
            const active = situations.includes(s.id);
            return (
              <label
                key={s.id}
                className={`tap flex cursor-pointer items-center rounded-full border px-3 text-sm ${
                  active ? "border-primary bg-primary font-bold text-white" : "border-line bg-surface text-ink"
                }`}
              >
                <input type="checkbox" checked={active} onChange={() => toggleSituation(s.id)} className="sr-only" />
                {s.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor="fortune-gender" className="font-bold">
          向いている人
        </label>
        <select
          id="fortune-gender"
          value={genderSuit}
          onChange={(e) => setGenderSuit(e.target.value as UserFortuneGenderSuit)}
          className={field}
        >
          {USER_FORTUNE_GENDER_SUITS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="fortune-nickname" className="font-bold">
          ニックネーム<span className="ml-1 text-xs font-normal text-muted">（なくてもOK・16文字まで・空なら「ひみつ」。本名・学校名は書かないでね）</span>
        </label>
        <input
          id="fortune-nickname"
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

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 shrink-0" />
        <span>ルールを読んで、自分で考えた言葉を送ります。公開された言葉がこのサイトに表示されることに同意します。</span>
      </label>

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
        {state === "sending" ? "送信中…" : "恋ことばを送る"}
      </button>
    </form>
  );
}
