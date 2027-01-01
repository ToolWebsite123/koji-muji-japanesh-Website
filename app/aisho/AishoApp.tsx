"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon } from "@/components/icons";
import ImagePreview from "@/components/ImagePreview";
import Kotori from "@/components/Kotori";
import {
  AISHO_RANK_LABEL,
  SEASON_LABEL,
  aishoAxes,
  aishoFor,
  aishoPercent,
  aishoNameError,
  birthdayError,
  formatBirthdayJa,
  seasonOf,
  seasonPairText,
  type AishoAxis,
  type AishoBirthdays,
  type AishoRank,
  type AishoResult,
} from "@/lib/aisho";
import { makeAishoImage } from "@/lib/aisho-image";
import { trackEvent } from "@/lib/analytics";
import { checkNickname, NICKNAME_ERROR_TEXT } from "@/lib/ng-words";
import { AISHO_NAME_MAX } from "@/lib/aisho";
import { NICKNAME_INPUT_MAX_LENGTH } from "@/lib/profile";
import { formatJaDate, fortuneDay } from "@/lib/time";

// { me, partner, meBirthday, partnerBirthday } — this device only, never sent
const STORE = "koikoto:aisho:v1";
const field = "tap w-full rounded-card-sm border border-field-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted";
const btn =
  "tap flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-3 text-sm font-bold text-ink hover:bg-soft disabled:opacity-60";

type Shown = { result: AishoResult; me: string; partner: string; day: string; birthdays: AishoBirthdays; axes: AishoAxis[] | null };

// Better compatibility = the two birds sit closer (px between them)
const BIRD_GAP: Record<AishoRank, number> = { daikichi: 0, chukichi: 14, kichi: 30, shokichi: 46, suekichi: 62 };

// Two birds fly toward each other; a heart appears between close ones
function BirdPair({ rank, flying = false }: { rank: AishoRank | null; flying?: boolean }) {
  const gap = rank ? BIRD_GAP[rank] : 90;
  const close = rank === "daikichi" || rank === "chukichi";
  return (
    <div aria-hidden="true" className="relative flex h-24 items-end justify-center" style={{ gap }}>
      <span className={flying ? "kotori-bob" : "bird-left"}>
        <Kotori mood={flying ? "smile" : "happy"} flying={flying} className="h-auto w-24" />
      </span>
      {close && !flying && (
        <svg viewBox="0 0 24 24" className="drift-in absolute left-1/2 top-0 h-6 w-6 -translate-x-1/2">
          <path d="M12 21 C5 15.5 2 12 2 8.2 C2 5.3 4.3 3 7.1 3 C9.2 3 11 4.3 12 6 C13 4.3 14.8 3 16.9 3 C19.7 3 22 5.3 22 8.2 C22 12 19 15.5 12 21 Z" fill="#D6305A" />
        </svg>
      )}
      <span className={flying ? "kotori-bob" : "bird-right"} style={flying ? { animationDelay: "-1.2s" } : undefined}>
        <Kotori mood={flying ? "smile" : "happy"} flying={flying} flip className="h-auto w-24" />
      </span>
    </div>
  );
}

function nameError(name: string): string {
  const e = aishoNameError(name);
  if (e === "empty") return "ニックネームを入れてね。";
  if (e === "too_long") return `${AISHO_NAME_MAX}文字以内で入れてね。`;
  const ng = checkNickname(name);
  return ng ? NICKNAME_ERROR_TEXT[ng] : "";
}

function birthdayErrorText(value: string, today: string, badInput: boolean): string {
  // A half-typed date reads as "" in the browser; badInput tells it apart from empty
  if (badInput) return "生年月日を正しく入れてね。空のままでも占えます。";
  const e = birthdayError(value, today);
  if (e === "invalid") return "生年月日を正しく入れてね。空のままでも占えます。";
  if (e === "future") return "未来の日付は入れられません。生年月日を確認してね。";
  if (e === "too_old") return "その日付は古すぎるみたい。生年月日を確認してね。";
  return "";
}

type Errors = { me?: string; partner?: string; meBirthday?: string; partnerBirthday?: string };

export default function AishoApp() {
  const [me, setMe] = useState("");
  const [partner, setPartner] = useState("");
  const [meBirthday, setMeBirthday] = useState("");
  const [partnerBirthday, setPartnerBirthday] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [phase, setPhase] = useState<"form" | "drawing" | "result">("form");
  const [shown, setShown] = useState<Shown | null>(null);
  const [withNames, setWithNames] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(null);
  const [imgError, setImgError] = useState(false);
  // Set after mount: the prerendered HTML must not bake in the build day
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(fortuneDay());
  }, []);
  const meBdRef = useRef<HTMLInputElement>(null);
  const partnerBdRef = useRef<HTMLInputElement>(null);

  // Names and birthdays come back from this device only
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as {
        me?: string;
        partner?: string;
        meBirthday?: string;
        partnerBirthday?: string;
      } | null;
      if (saved?.me) setMe(saved.me);
      if (saved?.partner) setPartner(saved.partner);
      if (saved?.meBirthday && !birthdayError(saved.meBirthday, fortuneDay())) setMeBirthday(saved.meBirthday);
      if (saved?.partnerBirthday && !birthdayError(saved.partnerBirthday, fortuneDay())) setPartnerBirthday(saved.partnerBirthday);
    } catch {
      // ignore broken data
    }
  }, []);

  function draw(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e: Errors = {
      me: nameError(me),
      partner: nameError(partner),
      meBirthday: birthdayErrorText(meBirthday, today, meBdRef.current?.validity.badInput ?? false),
      partnerBirthday: birthdayErrorText(partnerBirthday, today, partnerBdRef.current?.validity.badInput ?? false),
    };
    setErrors(e);
    const firstBad = e.me ? "aisho-me" : e.meBirthday ? "aisho-me-birthday" : e.partner ? "aisho-partner" : e.partnerBirthday ? "aisho-partner-birthday" : "";
    if (firstBad) {
      document.getElementById(firstBad)?.focus();
      return;
    }
    const a = me.trim();
    const b = partner.trim();
    const birthdays: AishoBirthdays = { me: meBirthday || undefined, partner: partnerBirthday || undefined };
    try {
      localStorage.setItem(STORE, JSON.stringify({ me: a, partner: b, meBirthday, partnerBirthday }));
    } catch {
      // private mode: still show the result
    }
    const day = fortuneDay();
    const result = aishoFor(a, b, day, birthdays);
    setShown({ result, me: a, partner: b, day, birthdays, axes: aishoAxes(a, b, day, birthdays) });
    setPhase("drawing");
    // Rank and whether birthdays were used — never the birthdays themselves
    trackEvent("aisho_complete", { rank: result.rank, birthday: birthdays.me || birthdays.partner ? "yes" : "no" });
    setTimeout(() => setPhase("result"), 900);
  }

  // Bring the result to the top once it is on screen (focus alone was too early)
  useEffect(() => {
    if (phase !== "result") return;
    const el = document.getElementById("aisho-result");
    el?.scrollIntoView({ block: "start" });
    el?.focus({ preventScroll: true });
  }, [phase]);

  function forget() {
    try {
      localStorage.removeItem(STORE);
    } catch {
      // nothing saved
    }
    setMe("");
    setPartner("");
    setMeBirthday("");
    setPartnerBirthday("");
    setErrors({});
    setShown(null);
    setPhase("form");
  }

  async function makeImage() {
    if (!shown) return;
    setBusy(true);
    setImgError(false);
    try {
      const blob = await makeAishoImage({
        result: shown.result,
        names: withNames ? [shown.me, shown.partner] : null,
        dateLabel: formatJaDate(shown.day),
        host: window.location.host,
      });
      setPreview({ url: URL.createObjectURL(blob), file: new File([blob], "koikoto-aisho.png", { type: "image/png" }) });
    } catch {
      setImgError(true);
    } finally {
      setBusy(false);
    }
  }

  if (phase === "drawing") {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-10 text-center">
        <BirdPair rank={null} flying />
        <p className="font-bold">ふたりの相性をみています…</p>
      </div>
    );
  }

  if (phase === "result" && shown) {
    const r = shown.result;
    return (
      <div className="flex flex-col gap-5">
        <article
          id="aisho-result"
          tabIndex={-1}
          aria-labelledby="aisho-rank"
          className="flex scroll-mt-20 flex-col items-center gap-4 rounded-card-lg border border-line bg-surface p-6 text-center outline-none"
        >
          <BirdPair rank={r.rank} />
          <p className="text-sm text-muted">
            {formatJaDate(shown.day)}の
            <span className="font-bold text-ink">
              {" "}
              {shown.me} と {shown.partner}{" "}
            </span>
          </p>
          {(shown.birthdays.me || shown.birthdays.partner) && (
            <div className="flex flex-col items-center gap-2">
              <ul className="flex flex-wrap justify-center gap-2 text-xs text-muted">
                {shown.birthdays.me && (
                  <li className="rounded-full bg-soft px-3 py-1">
                    {shown.me}：{formatBirthdayJa(shown.birthdays.me)}生まれ（{SEASON_LABEL[seasonOf(shown.birthdays.me)]}）
                  </li>
                )}
                {shown.birthdays.partner && (
                  <li className="rounded-full bg-soft px-3 py-1">
                    {shown.partner}：{formatBirthdayJa(shown.birthdays.partner)}生まれ（{SEASON_LABEL[seasonOf(shown.birthdays.partner)]}）
                  </li>
                )}
              </ul>
              {shown.birthdays.me && shown.birthdays.partner && (
                <p className="text-sm leading-relaxed">{seasonPairText(seasonOf(shown.birthdays.me), seasonOf(shown.birthdays.partner))}</p>
              )}
            </div>
          )}
          <p
            id="aisho-rank"
            className={`rounded-full px-8 py-2 font-display text-4xl font-extrabold ${r.rank === "daikichi" ? "bg-gold text-on-gold" : "bg-primary text-white"}`}
          >
            {AISHO_RANK_LABEL[r.rank]}
          </p>
          <p className="text-sm text-muted">相性% <span className="font-display text-3xl font-extrabold text-primary-text">{aishoPercent(shown.me, shown.partner, shown.day, shown.birthdays)}%</span>（目安です）</p>
          <h2 className="text-lg font-bold text-primary-text">{r.title}</h2>
          <div className="flex flex-col gap-1 text-2xl font-bold">
            {r.lines.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
        </article>

        {shown.axes && (
          <section aria-labelledby="aisho-axes" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
            <h3 id="aisho-axes" className="font-bold">
              ふたりのリズム
            </h3>
            <ul className="flex flex-col gap-3">
              {shown.axes.map((axis) => (
                <li key={axis.id} className="flex flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-bold">{axis.label}</span>
                    <span aria-hidden="true" className="tracking-[0.2em] text-primary">
                      {"●".repeat(axis.level)}
                      <span className="text-line">{"●".repeat(3 - axis.level)}</span>
                    </span>
                    <span className="font-bold text-primary-text">{axis.levelLabel}</span>
                  </p>
                  <p className="text-sm leading-relaxed text-muted">{axis.text}</p>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">生年月日から見た、今日のふたりの遊びの目安です。当たる・当たらないを約束するものではありません。</p>
          </section>
        )}

        <section aria-labelledby="aisho-kaisetsu" className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5">
          <h3 id="aisho-kaisetsu" className="font-bold">
            解説
          </h3>
          {r.kaisetsu.map((l) => (
            <p key={l} className="text-sm leading-relaxed">
              {l}
            </p>
          ))}
        </section>

        <section aria-labelledby="aisho-next" className="flex flex-col gap-1 rounded-card bg-soft p-5">
          <h3 id="aisho-next" className="font-bold text-primary-text">
            次の一歩
          </h3>
          <p>{r.next}</p>
        </section>

        <section aria-labelledby="aisho-share" className="flex flex-col gap-3">
          <h3 id="aisho-share" className="text-center font-bold">
            結果を画像にする
          </h3>
          <label className="flex items-center justify-center gap-2 text-sm">
            <input type="checkbox" checked={withNames} onChange={(e) => setWithNames(e.target.checked)} />
            画像にふたりの名前を入れる
          </label>
          <p className="text-center text-xs text-muted">生年月日は画像に入りません。</p>
          <button type="button" onClick={makeImage} disabled={busy} className={btn}>
            <ImageIcon className="h-5 w-5 text-primary" />
            {busy ? "作成中…" : "シェア用の画像を作る"}
          </button>
          <p role="status" className="min-h-5 text-center text-sm text-primary-text">
            {imgError ? "画像を作れませんでした。もう一度お試しください。" : ""}
          </p>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setPhase("form")} className={btn}>
            別のふたりで占う
          </button>
          <button type="button" onClick={forget} className={btn}>
            名前と生年月日を消す
          </button>
        </div>
        {preview && (
          <ImagePreview
            title="相性みくじの画像"
            url={preview.url}
            file={preview.file}
            onClose={() => {
              URL.revokeObjectURL(preview.url);
              setPreview(null);
            }}
            onSaved={() => trackEvent("share_click", { channel: "download" })}
          />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={draw} noValidate className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="aisho-me" className="font-bold">
            あなたのニックネーム
          </label>
          <input id="aisho-me" value={me} maxLength={NICKNAME_INPUT_MAX_LENGTH} onChange={(e) => setMe(e.target.value)} placeholder="例：さくら" autoComplete="nickname" className={field} aria-invalid={!!errors.me} />
          {errors.me && <p role="alert" className="text-sm error-text">{errors.me}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="aisho-me-birthday" className="text-sm font-bold">
            あなたの生年月日（任意）
          </label>
          <input
            id="aisho-me-birthday"
            ref={meBdRef}
            type="date"
            value={meBirthday}
            max={today || undefined}
            onChange={(e) => setMeBirthday(e.target.value)}
            autoComplete="off"
            className={field}
            aria-invalid={!!errors.meBirthday}
          />
          {errors.meBirthday && <p role="alert" className="text-sm error-text">{errors.meBirthday}</p>}
        </div>
      </div>
      <p aria-hidden="true" className="text-center text-2xl text-primary">
        ♡
      </p>
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="aisho-partner" className="font-bold">
            相手のニックネーム
          </label>
          <input id="aisho-partner" value={partner} maxLength={NICKNAME_INPUT_MAX_LENGTH} onChange={(e) => setPartner(e.target.value)} placeholder="例：はると" autoComplete="off" className={field} aria-invalid={!!errors.partner} />
          {errors.partner && <p role="alert" className="text-sm error-text">{errors.partner}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="aisho-partner-birthday" className="text-sm font-bold">
            相手の生年月日（任意）
          </label>
          <input
            id="aisho-partner-birthday"
            ref={partnerBdRef}
            type="date"
            value={partnerBirthday}
            max={today || undefined}
            onChange={(e) => setPartnerBirthday(e.target.value)}
            autoComplete="off"
            className={field}
            aria-invalid={!!errors.partnerBirthday}
          />
          {errors.partnerBirthday && <p role="alert" className="text-sm error-text">{errors.partnerBirthday}</p>}
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        生年月日は空のままでも占えます。入れると、ふたりの生まれた季節やリズムも合わせて占います。
        <br />
        名前と生年月日はこの端末の中だけに保存され、サーバーには送られません。シェア画像にも入りません。
      </p>
      <button type="submit" className="tap rounded-full bg-primary px-6 py-3 font-bold text-white hover:bg-primary-dark">
        相性みくじをひく
      </button>
    </form>
  );
}
