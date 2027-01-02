import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import ConsentAndAnalytics from "@/components/ConsentAndAnalytics";
import FontLoader from "@/components/FontLoader";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import NightSky from "@/components/NightSky";
import ServiceWorker from "@/components/ServiceWorker";
import { ogImage, organizationNode, websiteNode } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { THEME_COLOR, THEME_KEY } from "@/lib/theme";
import "./globals.css";

// Fonts: body text uses the device system font; only headings/display use
// the self-hosted Shippori Mincho subset from public/fonts/, loaded by
// <FontLoader /> (see scripts/copy-fonts.mjs).

// Static metadata: og:image / twitter:image are absolute URLs on SITE_URL
// (the canonical domain), so the layout never reads the request and every
// page under it can be prerendered.
const defaultOgImage = ogImage();

export const metadata: Metadata = {
  title: "恋ことみくじ",
  description: "一日ひとつ、あなたの恋にそっと寄りそう恋みくじ。",
  // Canonical, og:url and sitemap URLs are made absolute with SITE_URL (one config value)
  metadataBase: new URL(SITE_URL),
  openGraph: { type: "website", siteName: "恋ことみくじ", locale: "ja_JP", images: [defaultOgImage] },
  twitter: { card: "summary_large_image", images: [defaultOgImage.url] },
  // PWA (G7): installable, with its own icon and name on the home screen
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: "恋ことみくじ", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the page use the iPhone safe area (home bar) for the BottomNav
  viewportFit: "cover",
  themeColor: THEME_COLOR.dark,
};

// Runs before paint so a manually saved theme never flashes light mode first (F10)
// Also picks the sky colors for the time of day in Japan (JST = UTC+9)
const THEME_INIT_SCRIPT = `(function(){var d=document.documentElement;try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});d.dataset.theme=t==="light"?"light":"dark";}catch(e){d.dataset.theme="dark";}var h=new Date(Date.now()+324e5).getUTCHours();d.dataset.sky=h>=5&&h<10?"morning":h<16&&h>=10?"day":h>=16&&h<19?"evening":"night";})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        {/* Heading font up front (was idle-loaded: late swap shifted headings, CLS) */}
        <link rel="preload" as="font" type="font/woff2" href="/fonts/shippori-mincho-800.7e9c186b.woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/fonts/fonts.css" />
        {/* Static snippet only (no user input): prevents theme flash before hydration */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* Site-wide WebSite + Organization entities (same @id everywhere) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [websiteNode(), organizationNode()],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      {/* The footer has the bottom padding that keeps it visible above the fixed BottomNav on phones */}
      <body className="flex min-h-dvh flex-col bg-bg font-sans text-ink">
        {/* Keyboard users can jump straight to the content */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-full focus:bg-dark-card focus:px-4 focus:py-2 focus:text-white"
        >
          本文へスキップ
        </a>
        <NightSky />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <BottomNav />
        <ConsentAndAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID ?? ""} />
        <FontLoader />
        <ServiceWorker />
      </body>
    </html>
  );
}
