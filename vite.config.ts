import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";

// E2E tests set KOI_STATE_DIR so they get their OWN local D1 database (playwright.config.ts).
// Without it: the normal local database in .cloudflare/state (npm run dev / preview).
const stateDir = process.env.KOI_STATE_DIR;

export default defineConfig({
  // E2E only: lets a test send `Host: koimikujido-omikujido.com` to check /admin as in
  // production, and the live workers.dev host to check og:image stays on
  // SITE_URL (the canonical domain) whatever host serves the page
  preview: stateDir
    ? { allowedHosts: ["koimikujido-omikujido.com", "koji-muji-japanesh-website.counternumber139.workers.dev"] }
    : undefined,
  plugins: [
    vinext({
      images: { optimizer: imagesOptimizer() },
      // Prerender every statically renderable route after the build and
      // serve that HTML/RSC from Workers Static Assets (read-only page
      // cache): public pages are then static files, not a per-request
      // Worker render, and carry the public Cache-Control from
      // middleware/lib/cache-headers.ts so Cloudflare can edge-cache them.
      // Dynamic routes (/draw, /result, /pair, /post, /voice, /history,
      // /collection, /diary, /admin, /api/**) are force-dynamic and are
      // never prerendered. A new deployment replaces the prerendered set.
      prerender: true,
      cache: { cdn: staticAssetsAdapter() },
    }),
    cloudflare({
      persistState: stateDir ? { path: stateDir } : true,
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
