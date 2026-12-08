"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, mainNav } from "./nav-items";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const pathname = usePathname() ?? "/";

  return (
    <header className="border-b border-line bg-bg">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          prefetch={false}
          className="tap flex items-center font-display text-xl font-extrabold tracking-wide text-ink"
        >
          恋ことみくじ
        </Link>

        <div className="flex items-center gap-2">
          {/* Desktop / tablet navigation. On phones the BottomNav is used instead. */}
          <nav aria-label="メインメニュー" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {mainNav.map(({ href, label }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      // No prefetch: each prefetch is a Worker request (free plan: 100k/day)
                      prefetch={false}
                      aria-current={active ? "page" : undefined}
                      className={`tap flex items-center rounded-full px-4 text-sm font-medium transition-colors hover:bg-soft ${
                        active ? "bg-soft text-primary-text" : "text-muted"
                      }`}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
