"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import HeaderMenu from "./HeaderMenu";
import { headerNav, isActive, mainNav } from "./nav-items";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const pathname = usePathname() ?? "/";

  return (
    <header className="night-tokens header-night relative z-30">
      <div className="mx-auto flex h-14 max-w-[1920px] items-center justify-between gap-3 px-4 md:px-8">
        {/* The site name is a brand: never machine-translated, always one line */}
        <Link
          href="/"
          prefetch={false}
          translate="no"
          className="tap notranslate flex shrink-0 items-center whitespace-nowrap font-display text-xl font-extrabold tracking-wide text-ink"
        >
          恋ことみくじ
        </Link>

        <div className="flex min-w-0 items-center gap-2">
          {/* Desktop / tablet navigation. On phones the BottomNav is used instead.
              Longer labels (for example after browser translation) scroll sideways instead of overlapping. */}
          <nav aria-label="メインメニュー" className="hidden min-w-0 md:block">
            <ul className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none]">
              {[...mainNav, ...headerNav].map(({ href, label }, i) => {
                const active = isActive(pathname, href);
                return (
                  // The extra links need a wide screen; below lg they are in HeaderMenu
                  <li key={href} className={i >= mainNav.length ? "hidden lg:block" : undefined}>
                    <Link
                      href={href}
                      // No prefetch: each prefetch is a Worker request (free plan: 100k/day)
                      prefetch={false}
                      aria-current={active ? "page" : undefined}
                      className={`tap flex items-center rounded-full px-2.5 text-[13px] whitespace-nowrap xl:px-3 xl:text-sm font-medium transition-colors hover:bg-soft ${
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
          <HeaderMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
