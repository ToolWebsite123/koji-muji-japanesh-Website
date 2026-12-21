import Link from "next/link";

// Visible breadcrumb trail matching the page's BreadcrumbList JSON-LD
// (Group C item 28): same names, same order. The last item is the current
// page (aria-current, not a link). Links keep a 24px+ tap height.
export type BreadcrumbItem = { name: string; href?: string };

export default function Breadcrumbs({ items, className = "-mb-4" }: { items: BreadcrumbItem[]; className?: string }) {
  return (
    <nav aria-label="パンくずリスト" className={`${className} text-xs text-muted`}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={`${item.name}-${i}`} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true">›</span>}
            {item.href ? (
              <Link href={item.href} prefetch={false} className="inline-flex min-h-6 items-center underline-offset-4 hover:underline">
                {item.name}
              </Link>
            ) : (
              <span aria-current="page" className="inline-flex min-h-6 items-center font-bold text-ink/80">
                {item.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
