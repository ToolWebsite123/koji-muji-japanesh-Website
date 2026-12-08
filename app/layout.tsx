import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import ConsentAndAnalytics from "@/components/ConsentAndAnalytics";
import FontLoader from "@/components/FontLoader";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { THEME_COLOR, THEME_KEY } from "@/lib/theme";
import "./globals.css";

// Fonts: Zen Maru Gothic (body) and Shippori Mincho (display) are self-hosted
// from public/fonts/ and loaded by <FontLoader /> (see scripts/copy-fonts.mjs).

export const metadata: Metadata = {
  title: "恋ことみくじ",
  description: "一日ひとつ、あなたの恋にそっと寄りそう恋みくじ。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the page use the iPhone safe area (home bar) for the BottomNav
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
};

// Runs before paint so a manually saved theme never flashes light mode first (F10)
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        {/* Static snippet only (no user input): prevents theme flash before hydration */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      {/* Bottom padding keeps the footer visible above the fixed BottomNav on phones */}
      <body className="flex min-h-dvh flex-col bg-bg pb-[calc(4rem+env(safe-area-inset-bottom))] font-sans text-ink md:pb-0">
        {/* Keyboard users can jump straight to the content */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-full focus:bg-dark-card focus:px-4 focus:py-2 focus:text-white"
        >
          本文へスキップ
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <BottomNav />
        <ConsentAndAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID ?? ""} />
        <FontLoader />
      </body>
    </html>
  );
}
