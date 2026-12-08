import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import FontLoader from "@/components/FontLoader";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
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
  themeColor: "#FFF8F5",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      {/* Bottom padding keeps the footer visible above the fixed BottomNav on phones */}
      <body className="flex min-h-dvh flex-col bg-bg pb-[calc(4rem+env(safe-area-inset-bottom))] font-sans text-ink md:pb-0">
        {/* Keyboard users can jump straight to the content */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          本文へスキップ
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <BottomNav />
        <FontLoader />
      </body>
    </html>
  );
}
