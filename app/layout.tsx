import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import ConsentAndAnalytics from "@/components/ConsentAndAnalytics";
import FontLoader from "@/components/FontLoader";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import NightSky from "@/components/NightSky";
import ServiceWorker from "@/components/ServiceWorker";
import { ogImage } from "@/lib/seo";
import { siteOrigin } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";
import { THEME_COLOR, THEME_KEY } from "@/lib/theme";
import "./globals.css";

// Fonts: Zen Maru Gothic (body) and Shippori Mincho (display) are self-hosted
// from public/fonts/ and loaded by <FontLoader /> (see scripts/copy-fonts.mjs).

// Per-request only so og:image / twitter:image can be absolute URLs on the
// host serving the page (workers.dev today, koimikujido.com later). Titles,
// descriptions and canonicals are unchanged: metadataBase stays SITE_URL.
export async function generateMetadata(): Promise<Metadata> {
  const image = ogImage(await siteOrigin());
  return {
    title: "恋ことみくじ",
    description: "一日ひとつ、あなたの恋にそっと寄りそう恋みくじ。",
    // Canonical, og:url and sitemap URLs are made absolute with SITE_URL (one config value)
    metadataBase: new URL(SITE_URL),
    openGraph: { type: "website", siteName: "恋ことみくじ", locale: "ja_JP", images: [image] },
    twitter: { card: "summary_large_image", images: [image.url] },
    // PWA (G7): installable, with its own icon and name on the home screen
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
    appleWebApp: { capable: true, title: "恋ことみくじ", statusBarStyle: "default" },
  };
}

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
        {/* Static snippet only (no user input): prevents theme flash before hydration */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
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
