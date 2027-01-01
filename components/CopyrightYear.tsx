"use client";

import { useEffect, useState } from "react";

// Auto current year: prerendered HTML carries the build year, then the
// client updates it so the footer never goes stale across New Year.
export default function CopyrightYear() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);
  return <>{year}</>;
}
