"use client";

import { useState } from "react";

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);
  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      window.location.assign("/admin/login");
    }
  }
  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className="tap rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold transition-colors hover:bg-soft disabled:opacity-60"
    >
      ログアウト
    </button>
  );
}
