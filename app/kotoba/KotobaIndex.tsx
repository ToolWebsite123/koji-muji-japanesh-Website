"use client";

// /kotoba filter from the address, read in the browser so the page itself
// stays one prerendered, edge-cached HTML for every query variant.
// Filtered lists are for visitors; only the plain list is for search
// engines, so a filter/search query adds noindex + its own title here
// (the static HTML carries the plain list's indexable metadata and the
// /kotoba canonical).

import { useEffectiveSearchParams } from "@/components/use-effective-search-params";
import { useQueryNoindex } from "@/components/use-query-noindex";
import { KIKKYO_LABEL } from "@/lib/kikkyo";
import { parseKotobaFilter, statusLabel } from "@/lib/kotoba";
import { SITE_NAME } from "@/lib/site";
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

  return <KotobaView filter={filter} />;
}
