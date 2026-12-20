"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

// useSearchParams on a prerendered page: client-side navigation updates it,
// but a direct load of /print?n=10&s=99 (or /kotoba?kikkyo=…) can start
// with an empty query because the static HTML was built without one.
// This hook falls back to window.location.search after mount in that case,
// so query variants of a static page still work on first load, reload and
// shared links. Once the router reports a query, it wins.
export function useEffectiveSearchParams(): URLSearchParams {
  const searchParams = useSearchParams();
  const [locationSearch, setLocationSearch] = useState("");

  useEffect(() => {
    setLocationSearch(window.location.search);
  }, [searchParams]);

  const routerQuery = searchParams.toString();
  return new URLSearchParams(routerQuery || locationSearch);
}
