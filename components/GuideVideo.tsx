import { guideVideo, type GuideVideoSlug } from "@/lib/guide-videos";

// Responsive how-to video (owner order 2027-01-01: desktop par desktop
// jaisi, mobile par mobile jaisi). Two cuts of the same 11-second guide:
// mobile 720x1280 (9:16, <slug>.mp4) below md, desktop 1280x720 (16:9,
// <slug>-desktop.mp4) at md and up. Both are preload="none" with posters,
// and the hidden one is display:none, so nothing downloads until tap.
export function GuideVideoPlayer({
  slug,
  title,
  mobileClassName = "max-w-[240px]",
  desktopClassName = "max-w-[560px]",
}: {
  slug: GuideVideoSlug;
  title: string;
  mobileClassName?: string;
  desktopClassName?: string;
}) {
  return (
    <>
      <video
        className={`aspect-[9/16] w-full shrink-0 rounded-card bg-black md:hidden ${mobileClassName}`}
        controls
        playsInline
        preload="none"
        poster={`/videos/posters/${slug}.jpg`}
        aria-label={`${title}の使い方動画`}
      >
        <source src={`/videos/${slug}.mp4`} type="video/mp4" />
        <track kind="captions" srcLang="ja" label="日本語" src={`/videos/captions/${slug}.vtt`} />
      </video>
      <video
        className={`hidden aspect-video w-full shrink-0 rounded-card bg-black md:block ${desktopClassName}`}
        controls
        playsInline
        preload="none"
        poster={`/videos/posters/${slug}-desktop.jpg`}
        aria-label={`${title}の使い方動画`}
      >
        <source src={`/videos/${slug}-desktop.mp4`} type="video/mp4" />
        <track kind="captions" srcLang="ja" label="日本語" src={`/videos/captions/${slug}.vtt`} />
      </video>
    </>
  );
}

// Small how-to video section that lives on the page it explains (owner
// order 2027-01-01: har video usi page mein). The same videos are
// collected on /guide.
export default function GuideVideo({ slug }: { slug: GuideVideoSlug }) {
  const video = guideVideo(slug);
  return (
    <section
      aria-labelledby={`guide-video-${slug}`}
      className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-4 rounded-card-lg border border-line bg-surface p-5 md:max-w-[960px]"
    >
      <h2 id={`guide-video-${slug}`} className="font-display text-lg font-extrabold">
        動画で使い方：{video.title}
      </h2>
      <div className="flex w-full flex-col items-center gap-4 md:flex-row md:items-start md:justify-center">
        <GuideVideoPlayer slug={video.slug} title={video.title} />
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
