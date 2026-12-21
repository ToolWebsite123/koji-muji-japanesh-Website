import { CONTENT_UPDATED, formatContentDate, type ContentPage } from "@/lib/content-dates";

// Visible 最終更新日 at the foot of a content page. The same date is the
// page's JSON-LD dateModified (lib/content-dates.ts).
export default function UpdatedDate({ page }: { page: ContentPage }) {
  const iso = CONTENT_UPDATED[page];
  return (
    <p className="text-xs text-muted">
      最終更新日：<time dateTime={iso}>{formatContentDate(iso)}</time>
    </p>
  );
}
