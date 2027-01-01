import { guideVideo, type GuideVideoSlug } from "@/lib/guide-videos";

// Small how-to video section that lives on the page it explains (owner
// order 2027-01-01: har video usi page mein). Lazy by construction:
// preload="none" + poster, so nothing downloads until the visitor taps
// play. The same videos are collected on /guide.
export default function GuideVideo({ slug }: { slug: GuideVideoSlug }) {
  const video = guideVideo(slug);
  return (
    <section
      aria-labelledby={`guide-video-${slug}`}
      className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-4 rounded-card-lg border border-line bg-surface p-5"
    >
      <h2 id={`guide-video-${slug}`} className="font-display text-lg font-extrabold">
        動画で使い方：{video.title}
      </h2>
      <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-center">
        <video
          className="aspect-[9/16] w-full max-w-[240px] shrink-0 rounded-card bg-black"
          controls
          playsInline
          preload="none"
          poster={`/videos/posters/${video.slug}.jpg`}
          aria-label={`${video.title}の使い方動画`}
        >
          <source src={`/videos/${video.slug}.mp4`} type="video/mp4" />
          <track kind="captions" srcLang="ja" label="日本語" src={`/videos/captions/${video.slug}.vtt`} />
        </video>
        <ol className="flex flex-col gap-2 text-sm leading-7 text-muted">
          {video.steps.map((step, i) => (
            <li key={step} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-soft font-display font-extrabold text-primary-text"
              >
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
