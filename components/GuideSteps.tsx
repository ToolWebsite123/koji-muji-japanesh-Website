import { guideSteps, type GuideSlug } from "@/lib/guide-steps";

// Arrow step images (owner order 2027-01-01: videos hatao, arrow wali
// step images). 3 real screenshots per page, each with a big arrow +
// number circle + Japanese caption baked in. Desktop sees the desktop
// screenshot, mobile the mobile one (<picture> media switch), so the
// layout in the image matches the device in hand. Images are lazy:
// nothing downloads until the section nears the viewport.
export function GuideStepImages({ slug, title, steps }: {
  slug: GuideSlug;
  title: string;
  steps: readonly string[];
}) {
  return (
    <ol className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
      {steps.map((step, i) => (
        <li key={step} className="flex flex-col items-center gap-2">
          <picture className="w-full max-w-[400px] sm:max-w-none">
            <source media="(min-width: 768px)" srcSet={`/guide-steps/${slug}-${i + 1}-desktop.webp`} />
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img */}
            <img
              src={`/guide-steps/${slug}-${i + 1}.webp`}
              alt={`${title} ステップ${i + 1}：${step}`}
              width={780}
              height={1520}
              loading="lazy"
              decoding="async"
              className="aspect-[390/760] w-full rounded-card border border-line object-cover md:aspect-[1280/800]"
            />
          </picture>
          <p className="flex items-start gap-2 text-sm leading-6 text-muted">
            <span
              aria-hidden="true"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft font-display text-xs font-extrabold text-primary-text"
            >
              {i + 1}
            </span>
            <span>{step}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

// Small how-to section that lives on the page it explains. All guides
// are also collected on /guide.
export default function GuideSteps({ slug }: { slug: GuideSlug }) {
  const guide = guideSteps(slug);
  return (
    <section
      aria-labelledby={`guide-steps-${slug}`}
      className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-4 rounded-card-lg border border-line bg-surface p-5 md:max-w-[1080px]"
    >
      <h2 id={`guide-steps-${slug}`} className="font-display text-lg font-extrabold">
        画像で使い方：{guide.title}
      </h2>
      <GuideStepImages slug={guide.slug} title={guide.title} steps={guide.steps} />
    </section>
  );
}
