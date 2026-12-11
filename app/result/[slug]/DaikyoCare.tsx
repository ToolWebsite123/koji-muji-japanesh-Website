import Kotori from "@/components/Kotori";
import { DAIKYO_CARE, omamoriFor } from "@/lib/omamori";

// Shown under a 大凶 letter: ことり gives a feather, a kind note and one おまもりの言葉
export default function DaikyoCare({ slug }: { slug: string }) {
  return (
    <section aria-labelledby="daikyo-care" className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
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
      <h2 id="daikyo-care" className="text-center text-lg font-extrabold">
        {DAIKYO_CARE.title}
      </h2>
      {DAIKYO_CARE.body.map((p) => (
        <p key={p} className="text-sm leading-relaxed">
          {p}
        </p>
      ))}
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
    </section>
  );
}
