import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";

// E2E tests set KOI_STATE_DIR so they get their OWN local D1 database (playwright.config.ts).
// Without it: the normal local database in .cloudflare/state (npm run dev / preview).
const stateDir = process.env.KOI_STATE_DIR;

export default defineConfig({
  // E2E only: lets a test send `Host: koimikujido.com` to check /admin as in
  // production, and the live workers.dev host to check og:image follows it
  preview: stateDir
    ? { allowedHosts: ["koimikujido.com", "koji-muji-japanesh-website.counternumber139.workers.dev"] }
    : undefined,
  plugins: [
    vinext({
      images: { optimizer: imagesOptimizer() },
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
