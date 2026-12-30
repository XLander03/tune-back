import { bindings, defineConfig, exports } from "cf/config";
import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

/** What gets deployed to Cloudflare. */
export default defineConfig({
  worker: {
    name: "tune-back",
    compatibilityDate: "2026-12-01",
    entrypoint,
    observability: { enabled: true },
    assets: { runWorkerFirst: ["/api/*"] },
    env: {
      /** Set outside the code: .dev.vars on your machine, a secret when deployed. Empty means built-in questions only. */
      ANTHROPIC_API_KEY: bindings.secret(),
      /** Empty means the default in worker/brain.ts. */
      COMPANION_MODEL: bindings.text(""),
      /** Live replies per day, across all visitors. */
      COMPANION_DAILY_LIMIT: bindings.text("500"),
      /** Comma-separated. Only needed if the page is hosted on another domain. */
      COMPANION_ALLOWED_ORIGINS: bindings.text(""),
    },
    exports: { SpendingGuard: exports.durableObject({ storage: "sqlite" }) },
  },
});
