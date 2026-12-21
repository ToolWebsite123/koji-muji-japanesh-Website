"use client";

// /kotoba filter from the address, read in the browser so the page itself
// stays one prerendered, edge-cached HTML for every query variant.
// Filtered lists (?status= / ?kikkyo= / ?q=) are for visitors: they add
// noindex,follow + their own title here and keep the plain /kotoba
// canonical. A plain ?page=N list is indexable with a self-referencing
// canonical (also set here; the static HTML carries page 1's metadata).

import { useEffect } from "react";
import { useEffectiveSearchParams } from "@/components/use-effective-search-params";
import { useQueryNoindex } from "@/components/use-query-noindex";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { parseKotobaFilter, statusLabel } from "@/lib/kotoba";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import KotobaView from "./KotobaView";

export default function KotobaIndex() {
  const sp = useEffectiveSearchParams();
  const filter = parseKotobaFilter({
    kikkyo: sp.get("kikkyo") ?? undefined,
    status: sp.get("status") ?? undefined,
    page: sp.get("page") ?? undefined,
    q: sp.get("q") ?? undefined,
  });
  const filtered = Boolean(filter.kikkyo || filter.status || filter.q);
  const parts = [filter.kikkyo && KIKKYO_LABEL[filter.kikkyo], filter.status && statusLabel(filter.status)]
    .filter(Boolean)
    .join("・");
  const title = parts ? `${parts}の恋みくじの言葉一覧` : "恋みくじの言葉一覧";
  const page = filter.page > 1 ? `（${filter.page}ページ目）` : "";
  useQueryNoindex(filtered, filtered || filter.page > 1 ? `${title}${page}｜${SITE_NAME}` : undefined);

  // ?page=N (no filter) is its own indexable list page: self-referencing
  // canonical. Filtered variants (?status= / ?kikkyo= / ?q=) keep the plain
  // /kotoba canonical and the noindex above.
  const selfCanonical = !filtered && filter.page > 1 ? `${SITE_URL}/kotoba?page=${filter.page}` : null;
  useEffect(() => {
    if (!selfCanonical) return;
    const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) return;
    const previous = link.getAttribute("href");
    link.setAttribute("href", selfCanonical);
    return () => {
      if (previous !== null) link.setAttribute("href", previous);
    };
  }, [selfCanonical]);

  return <KotobaView filter={filter} />;
}
