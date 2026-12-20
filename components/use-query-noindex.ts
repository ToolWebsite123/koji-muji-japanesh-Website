"use client";

import { useEffect, useRef } from "react";

// Query variants of a prerendered page (/kotoba?kikkyo=…, /print?n=…&s=…)
// share the plain page's static HTML, so their noindex cannot come from
// server metadata any more. When the query is present this adds
// <meta name="robots" content="noindex, follow"> (and the variant title,
// when given) in the browser, and removes/restores both when it goes away.
// The canonical stays the plain page, which is what should be indexed.
export function useQueryNoindex(active: boolean, title?: string) {
  const originalTitle = useRef<string | null>(null);

  useEffect(() => {
    if (originalTitle.current === null) originalTitle.current = document.title;
    if (!active) return;

    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const previous = meta?.getAttribute("content") ?? null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex, follow");
    if (title) document.title = title;

    return () => {
      if (created) meta.remove();
      else if (previous !== null) meta.setAttribute("content", previous);
      if (title && originalTitle.current !== null) document.title = originalTitle.current;
    };
  }, [active, title]);
}
