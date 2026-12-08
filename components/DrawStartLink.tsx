"use client";

import Link, { type LinkProps } from "next/link";
import { type AnalyticsEventMap, trackEvent } from "@/lib/analytics";

type Props = LinkProps & {
  source: AnalyticsEventMap["draw_start"]["source"];
  className?: string;
  children: React.ReactNode;
};

// Fires GA4 draw_start when clicking a "恋みくじをひく" CTA (PRD Section 16)
export default function DrawStartLink({ source, onClick, children, ...props }: Props & { onClick?: React.MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        trackEvent("draw_start", { source });
        onClick?.(e);
      }}
    >
      {children}
    </Link>
  );
}

