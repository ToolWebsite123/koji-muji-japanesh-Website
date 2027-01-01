"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { DrawResponse } from "@/app/api/draw/route";
import ChoiceGroup from "@/components/ChoiceGroup";
import LetterArrival from "@/components/LetterArrival";
import { trackEvent } from "@/lib/analytics";
import type { Kikkyo } from "@/lib/kikkyo";
import { loadSettings, saveSettings, systemPrefersReducedMotion } from "@/lib/settings";
import { checkNickname, NICKNAME_ERROR_TEXT } from "@/lib/ng-words";
import {
  charCount,
  DEFAULT_PROFILE,
  GENDERS,
  HONORIFICS,
  LIFE_STAGES,
  LOVE_STATUSES,
  NICKNAME_INPUT_MAX_LENGTH,
  NICKNAME_MAX,
  normalizeProfile,
  RELATIONS,
  type Profile,
} from "@/lib/profile";

const STORAGE_KEY = "koikoto:profile:v1";

// Ask the server for today's fortune (runs while ことり is flying in)
async function requestDraw(profile: Profile, slip: number | null): Promise<DrawResponse> {
  try {
    const res = await fetch("/api/draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slip ? { ...profile, slip } : profile),
    });
    return (await res.json()) as DrawResponse;
  } catch {
    return { ok: false, error: "server" };
  }
}

// Saved answers live only in this browser (PRD F2: remember previous answers)
function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeProfile(JSON.parse(raw)) : null;
  } catch {
    return null; // private mode / storage blocked: just start fresh
  }
}

function saveProfile(p: Profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore: the form still works without saving
  }
}

export default function DrawForm({ initialStatus }: { initialStatus?: string }) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [nicknameTouched, setNicknameTouched] = useState(false);
  const [phase, setPhase] = useState<"form" | "drawing" | "error">("form");
  const router = useRouter();
  // Animation setting (PRD F3): user's choice, or forced off by the phone's "reduce motion"
  const [motionOff, setMotionOff] = useState(false);
  // Submit stays disabled until hydration: a pre-hydration / no-JS submit
  // must never put nickname/gender/age in the URL (form is method=post too).
  const [hydrated, setHydrated] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);
  const [slip, setSlip] = useState<number | null>(null);

  // Restore previous answers and settings after the page loads
  useEffect(() => {
    setHydrated(true);
    const stored = loadProfile();
    if (stored) setProfile(stored);
    // From a worry-theme page: that situation is already chosen
    if (initialStatus && LOVE_STATUSES.some((o) => o.id === initialStatus)) {
      setProfile((p) => ({ ...p, status: initialStatus }));
    }
    setMotionOff(loadSettings().motionOff);
    setSystemReduced(systemPrefersReducedMotion());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setPhase("form");
    setProfile((p) => ({ ...p, [key]: value }));
  };

  function toggleMotion(off: boolean) {
    setMotionOff(off);
    saveSettings({ motionOff: off });
  }

  const [serverNicknameError, setServerNicknameError] = useState(false);
  // Server answer, and whether the user has opened (or skipped) the letter
  const [drawn, setDrawn] = useState<{ slug: string; kikkyo: Kikkyo } | null>(null);
  const [opened, setOpened] = useState<{ letter: boolean } | null>(null);

  const handleOpen = useCallback((letter: boolean) => setOpened({ letter }), []);

  // Both ready: go to the result (the overlay stays on screen while it loads)
  useEffect(() => {
    if (phase !== "drawing" || !drawn || !opened) return;
    router.push(`/result/${drawn.slug}${opened.letter ? "?letter=1" : ""}`);
  }, [phase, drawn, opened, router]);

  const nicknameError = checkNickname(profile.nickname);
  const showNicknameError = nicknameError !== null && (nicknameTouched || charCount(profile.nickname) > NICKNAME_MAX);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNicknameTouched(true);
    if (nicknameError) {
      document.getElementById("nickname")?.focus();
      return;
    }
    const clean = normalizeProfile(profile);
    saveProfile(clean);
    setServerNicknameError(false);
    trackEvent("form_submit", {});
    setDrawn(null);
    setOpened(null);
    setPhase("drawing");
    void requestDraw(clean, slip).then((r) => {
      if (r.ok) {
        setDrawn({ slug: r.slug, kikkyo: r.kikkyo });
        return;
      }
      if (r.error === "nickname") {
        setServerNicknameError(true);
        setPhase("form");
        document.getElementById("nickname")?.focus();
        return;
      }
      setPhase("error");
    });
  }

  return (
    <>
    {phase === "drawing" && (
      <LetterArrival motionOff={motionOff || systemReduced} kikkyo={drawn?.kikkyo ?? null} onOpen={handleOpen} />
    )}
    <form method="post" action="/draw" onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
      {/* Nickname */}
      <div className="flex flex-col gap-2">
        <label htmlFor="nickname" className="font-bold">
          ニックネーム
          <span className="ml-2 text-xs font-normal text-muted">空らんなら「ひみつ」</span>
        </label>
        <input
          id="nickname"
          name="nickname"
          type="text"
          inputMode="text"
          autoComplete="off"
          enterKeyHint="done"
          value={profile.nickname}
          maxLength={NICKNAME_INPUT_MAX_LENGTH}
          onChange={(e) => set("nickname", e.target.value)}
          onBlur={() => setNicknameTouched(true)}
          aria-invalid={showNicknameError}
          aria-describedby="nickname-help nickname-error"
          placeholder="例：ゆい"
          className={`tap rounded-card-sm border bg-surface px-4 py-3 text-base text-ink placeholder:text-muted ${
            showNicknameError ? "border-primary-text" : "border-field-line"
          }`}
        />
        <div className="flex justify-between gap-2 text-xs">
          <p id="nickname-help" className="text-muted">
            本名ではなく、ニックネームで入力してね。
          </p>
          <p className={charCount(profile.nickname) > NICKNAME_MAX ? "text-primary-text" : "text-muted"}>
            {charCount(profile.nickname)}/{NICKNAME_MAX}
          </p>
        </div>
        <p id="nickname-error" role="alert" className="min-h-5 text-sm error-text">
          {showNicknameError && nicknameError
            ? NICKNAME_ERROR_TEXT[nicknameError]
            : serverNicknameError
              ? NICKNAME_ERROR_TEXT.ng_word
              : ""}
        </p>
      </div>

      <ChoiceGroup
        name="honorific"
        legend="呼ばれかた"
        hint="ニックネームのあとにつける敬称"
        options={HONORIFICS}
        value={profile.honorific}
        onChange={(v) => set("honorific", v)}
      />

      <ChoiceGroup
        name="gender"
        legend="あなたの性別"
        options={GENDERS}
        value={profile.gender}
        onChange={(v) => set("gender", v)}
        columns={2}
      />

      <ChoiceGroup
        name="targetGender"
        legend="気になる人の性別"
        options={GENDERS}
        value={profile.targetGender}
        onChange={(v) => set("targetGender", v)}
        columns={2}
      />

      <ChoiceGroup
        name="lifeStage"
        legend="あなたについて"
        options={LIFE_STAGES}
        value={profile.lifeStage}
        onChange={(v) => set("lifeStage", v)}
      />

      <ChoiceGroup
        name="relation"
        legend="相手との関係"
        options={RELATIONS}
        value={profile.relation}
        onChange={(v) => set("relation", v)}
        columns={2}
      />

      <ChoiceGroup
        name="status"
        legend="いまの恋の状況"
        options={LOVE_STATUSES}
        value={profile.status}
        onChange={(v) => set("status", v)}
        columns={2}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="font-bold">札を自分で選ぶ<span className="ml-2 text-xs font-normal text-muted">任意・選ばなければおまかせ</span></legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="group" aria-label="札を選ぶ">
          {Array.from({length:12},(_,i)=>i+1).map((n)=>(
            <button key={n} type="button" aria-pressed={slip===n} onClick={()=>setSlip(slip===n?null:n)} className={`tap min-h-14 rounded-card-sm border px-2 py-3 font-display font-bold ${slip===n?"border-primary bg-soft text-primary-text":"border-line bg-surface"}`}>{n}番</button>
          ))}
        </div>
        <p className="text-xs text-muted" aria-live="polite">{slip ? `${slip}番の札を選びました。運勢の確率は変わりません。` : "気になる札があれば選んでね。運勢の確率は変わりません。"}</p>
      </fieldset>

      {/* Blur mode: hides nickname and status on the result screen (F5) */}
      <div className="rounded-card border border-line bg-soft p-4">
        <label htmlFor="blur" className="tap flex cursor-pointer items-start gap-3">
          <input
            id="blur"
            type="checkbox"
            checked={profile.blur}
            onChange={(e) => set("blur", e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-primary"
          />
          <span>
            <span className="block font-bold">ぼかしモード</span>
            <span className="block text-sm text-muted">
              結果画面でニックネームと恋の状況をぼかします。スクショを人に見られても安心。
            </span>
          </span>
        </label>
      </div>

      {/* Animation off (PRD F3). Locked on when the phone asks for less motion. */}
      <div className="-mt-4 rounded-card border border-line bg-surface p-4">
        <label htmlFor="motion-off" className="tap flex cursor-pointer items-start gap-3">
          <input
            id="motion-off"
            type="checkbox"
            checked={motionOff || systemReduced}
            disabled={systemReduced}
            onChange={(e) => toggleMotion(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-primary"
          />
          <span>
            <span className="block font-bold">演出をオフにする</span>
            <span className="block text-sm text-muted">
              {systemReduced
                ? "端末の「動きを減らす」設定がオンのため、演出はオフになっています。"
                : "ことりと恋文のアニメーションをオフにして、すぐに結果を表示します。"}
            </span>
          </span>
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          disabled={!hydrated}
          className="tap w-full rounded-full bg-primary px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-primary-dark disabled:opacity-60"
        >
          この内容でみくじをひく
        </button>
        <p className="text-center text-xs text-muted">
          入力内容は次回のためにこの端末に保存されます。結果を作るためにサーバーへ送られ、ニックネーム・敬称・恋の状況・ぼかし設定は結果と一緒に保存されます（性別・年代・相手との関係は保存しません）。
        </p>
        <p role="status" className="min-h-5 text-center text-sm text-primary-text">
          {phase === "error" ? "うまくひけませんでした。時間をおいてもう一度お試しください。" : ""}
        </p>
      </div>
    </form>
    </>
  );
}
