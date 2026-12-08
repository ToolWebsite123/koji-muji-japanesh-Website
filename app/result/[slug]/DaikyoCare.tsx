import { DAIKYO_CARE, omamoriFor } from "@/lib/omamori";

// Shown under a 大凶 slip: a kind note and one おまもりの言葉 (Step 7)
export default function DaikyoCare({ slug }: { slug: string }) {
  return (
    <section aria-labelledby="daikyo-care" className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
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
