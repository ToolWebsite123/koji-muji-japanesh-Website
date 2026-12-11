"use client";

// 「メニュー」 button in the header on phones and tablets. A native <details>,
// so it opens even before JavaScript has loaded.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { headerNav, isActive, menuNav } from "./nav-items";

export default function HeaderMenu() {
  const pathname = usePathname() ?? "/";
  const box = useRef<HTMLDetailsElement>(null);

  // Close after moving to another page
  useEffect(() => {
    if (box.current) box.current.open = false;
  }, [pathname]);

  // Close with Escape or a tap outside
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !box.current?.open) return;
      box.current.open = false;
      box.current.querySelector("summary")?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (box.current?.open && !box.current.contains(e.target as Node)) box.current.open = false;
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  const link = (href: string, label: string, strong: boolean) => {
    const active = isActive(pathname, href);
    return (
      <li key={href}>
        <Link
          href={href}
          prefetch={false}
          aria-current={active ? "page" : undefined}
          onClick={() => {
            if (box.current) box.current.open = false;
          }}
          className={`tap flex h-full items-center justify-center rounded-card-sm border border-line px-2 py-3 text-center text-sm transition-colors hover:bg-soft ${
            strong ? "font-bold" : "font-medium"
          } ${active ? "bg-soft text-primary-text" : "bg-surface text-ink"}`}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <details ref={box} className="group lg:hidden">
      <summary className="tap flex cursor-pointer list-none items-center rounded-full border border-line px-4 text-sm font-bold text-ink transition-colors hover:bg-soft group-open:bg-soft [&::-webkit-details-marker]:hidden">
        メニュー
      </summary>
      <nav
        aria-label="すべてのメニュー"
        className="absolute inset-x-0 top-full z-50 border-b border-line bg-bg shadow-lg"
      >
        <div className="mx-auto flex max-w-xl flex-col gap-2 p-4">
          <ul className="grid grid-cols-2 gap-2">{headerNav.map((n) => link(n.href, n.label, true))}</ul>
          <ul className="grid grid-cols-2 gap-2">{menuNav.map((n) => link(n.href, n.label, false))}</ul>
        </div>
      </nav>
    </details>
  );
}
