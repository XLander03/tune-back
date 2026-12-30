import { defineConfig, loadEnv } from "vite";

/** Runs the same companion API inside `npm run dev`, so there is only one process to start. */
function companionApi(mode) {
  return {
    name: "companion-api",
    apply: "serve",
    async configureServer(server) {
      const env = loadEnv(mode, process.cwd(), ["ANTHROPIC_", "COMPANION_"]);
      for (const [key, value] of Object.entries(env)) if (value) process.env[key] ??= value;
      const { createApiFromEnv } = await import("./server/api.js");
      server.middlewares.use("/api/companion", createApiFromEnv());
    },
  };
}

export default defineConfig(({ mode }) => ({ plugins: [companionApi(mode)] }));
