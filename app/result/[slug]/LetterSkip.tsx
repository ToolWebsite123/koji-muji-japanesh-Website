"use client";

import { useEffect, useState } from "react";

// While the letter is being written: a スキップ button (inside the letter, where no banner covers it)
// that shows everything at once.
// Also drops ?letter=1 from the address so a reload or a copied link shows the plain letter.
export default function LetterSkip({ targetId, doneAt }: { targetId: string; doneAt: number }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("letter")) {
      url.searchParams.delete("letter");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    }
    const t = setTimeout(() => setVisible(false), doneAt);
    return () => clearTimeout(t);
  }, [doneAt]);

  if (!visible) return null;
  return (
    <button
      type="button"
      onClick={() => {
        document.getElementById(targetId)?.classList.add("ink-done");
        setVisible(false);
      }}
      className="tap rounded-full border border-line bg-surface px-4 font-sans text-sm font-bold text-primary-text"
    >
      スキップ
    </button>
  );
}
