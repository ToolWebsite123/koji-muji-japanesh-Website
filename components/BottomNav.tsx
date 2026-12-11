"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, mainNav } from "./nav-items";

// Fixed tab bar at the bottom of the screen on phones (hidden from md and up)
export default function BottomNav() {
  const pathname = usePathname() ?? "/";

  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-md">
        {mainNav.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                // No prefetch: each prefetch is a Worker request (free plan: 100k/day)
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? "text-primary-text" : "text-muted"
                }`}
              >
                <Icon className="h-6 w-6" />
                {/* Translated labels can be long: at most 2 short lines, never taller than the bar */}
                <span className="line-clamp-2 max-w-full px-1 text-center leading-tight">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
