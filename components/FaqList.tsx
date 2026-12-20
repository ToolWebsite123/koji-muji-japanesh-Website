// The one FAQ pattern for every content page (audit issue 10).
//
// Before this, 8 of the 12 content pages used details/summary with a plain
// "Q." span and 4 used an <h3> inside the summary with a bordered answer.
// The majority pattern is the standard now, in one shared component so the
// pages cannot drift apart again. Native <details> keeps it keyboard- and
// screen-reader-friendly with no JavaScript; the summary keeps a 44px tap
// target (see .faq-summary in app/globals.css).
// The /faq legal page keeps its own single-column legal layout; it already
// uses the same no-<h3> summary pattern.

export type FaqItem = { q: string; a: string };

export default function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3">
      {items.map(({ q, a }) => (
        <details key={q} className="faq-card">
          <summary className="faq-summary">
            <span>Q. {q}</span>
            <span aria-hidden="true" className="faq-plus">
              ＋
            </span>
          </summary>
          <p className="faq-answer">{a}</p>
        </details>
      ))}
    </div>
  );
}
