import Link from "next/link";
import Kotori from "@/components/Kotori";
import { CARE_ACTIONS, DAIKYO_CARE, HELP_LINK, SUEKICHI_CARE, omamoriFor } from "@/lib/omamori";

// Shown under a 大凶 / 末吉 letter: a soft landing, never a scare. ことり gives a
// feather, a kind note, a breathing reset and one おまもりの言葉.
export default function DaikyoCare({ slug, kikkyo }: { slug: string; kikkyo: "daikyo" | "suekichi" }) {
  const care = kikkyo === "daikyo" ? DAIKYO_CARE : SUEKICHI_CARE;
  return (
    <section aria-labelledby="low-care" className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
      {/* ことり hands over a feather that protects you */}
      <div className="flex items-center justify-center gap-3">
        <Kotori mood="smile" carry="feather" className="h-20 w-24 shrink-0 kotori-bob" />
        <p className="relative rounded-card-sm border border-line bg-soft px-4 py-2 font-display text-base font-bold">
          この羽根が
          <br />
          あなたを守るよ
        </p>
      </div>
      <div aria-hidden="true" className="drift-in mx-auto">
        <svg viewBox="0 0 120 60" className="h-14 w-28">
          <path d="M8 52 C22 22 62 6 112 8 C100 30 62 54 8 52 Z" fill="#FFF4EE" stroke="#E2B86B" strokeWidth="2" />
          <path d="M8 52 C40 38 74 22 112 8" fill="none" stroke="#E2B86B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <h2 id="low-care" className="text-center text-lg font-extrabold">
        {care.title}
      </h2>
      {care.body.map((p) => (
        <p key={p} className="text-sm leading-relaxed">
          {p}
        </p>
      ))}

      {/* Breathing reset: the circle grows/shrinks slowly; still under reduced-motion */}
      <div className="flex items-center gap-4 rounded-card-sm bg-soft px-4 py-3">
        <span aria-hidden="true" className="breathe h-12 w-12 shrink-0 rounded-full border-2 border-gold bg-surface" />
        <p className="text-sm leading-relaxed">
          <span className="font-bold">ことりと深呼吸</span>
          <br />
          円がふくらむあいだ吸って、しぼむあいだゆっくり吐いてみてね。3回で十分だよ。
        </p>
      </div>

      <div>
        <h3 className="text-sm font-bold text-primary-text">今日の小さなリセット</h3>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
          {CARE_ACTIONS.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>

      <figure
        aria-labelledby="omamori-label"
        className="mx-auto flex w-full max-w-[280px] flex-col items-center gap-3 rounded-t-[48px] rounded-b-card border-2 border-gold bg-soft px-5 pt-6 pb-5 text-center"
      >
        <span aria-hidden="true" className="h-3 w-3 rounded-full border-2 border-gold" />
        <figcaption id="omamori-label" className="text-xs font-bold tracking-widest text-primary-text">
          おまもりの言葉
        </figcaption>
        <blockquote className="font-display text-xl font-bold leading-relaxed">{omamoriFor(slug)}</blockquote>
      </figure>

      <p className="text-center text-xs leading-relaxed text-muted">
        つらい気持ちが続くときは、ひとりで抱えこまないでね。
        <br />
        <a href={HELP_LINK.href} target="_blank" rel="noopener noreferrer" className="font-bold text-primary-text underline">
          {HELP_LINK.label}
        </a>
        の相談窓口や、身近な人を頼ってください。
        <Link href="/disclaimer" prefetch={false} className="font-bold text-primary-text underline">
          くわしくはこちら
        </Link>
      </p>
    </section>
  );
}
