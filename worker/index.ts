import { exports } from "cloudflare:workers";
import Anthropic from "@anthropic-ai/sdk";
import { createApp } from "./app.ts";
import { createBrain, DEFAULT_MODEL } from "./brain.ts";

export { SpendingGuard } from "./spending-guard.ts";

let app: ReturnType<typeof createApp> | undefined;

function build(env: Env) {
  const { ANTHROPIC_API_KEY: apiKey, COMPANION_MODEL: model, COMPANION_ALLOWED_ORIGINS: origins } = env;
  return createApp({
    brain: apiKey ? createBrain({ client: new Anthropic({ apiKey }), model: model || DEFAULT_MODEL }) : null,
    allow: (visitor) => exports.SpendingGuard.getByName("site").take(visitor),
    allowedOrigins: origins
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  });
}

/** Handles /api/*. Everything else is served straight from Cloudflare's static assets. */
export default {
  fetch(request, env, ctx) {
    app ??= build(env);
    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
