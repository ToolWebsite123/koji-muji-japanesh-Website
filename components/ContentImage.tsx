// Small illustration placed on the right side of a content section's
// opening text (user request: right side, small width/height).
// Desktop: fixed ~380px wide in a two-column row, text on the left.
// Mobile: full width on top, height limited by the 16/9 crop.
// Every src is an 800w webp with a 480w sibling ("-480.webp", audit Low):
// srcSet lets 1x screens take the ~25KB file instead of the ~80KB one.

export default function ContentImage({
  src,
  alt,
  caption,
}: {
  src: string;
  /** Japanese alt text describing the illustration */
  alt: string;
  caption?: string;
}) {
  return (
    <figure className="order-first w-full shrink-0 md:order-last md:w-[380px]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static webp in public/, sized below */}
      <img
        src={src}
        srcSet={`${src.replace(/\.webp$/, "-480.webp")} 480w, ${src} 800w`}
        sizes="(max-width: 767px) 100vw, 380px"
        alt={alt}
        width={800}
        height={450}
        loading="lazy"
        decoding="async"
        className="aspect-video h-auto w-full rounded-3xl object-cover shadow-lg"
      />
      {caption ? (
        <figcaption className="mt-2 text-center text-sm opacity-75">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
