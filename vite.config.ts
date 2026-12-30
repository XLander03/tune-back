import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// Runs the Worker in Cloudflare's own runtime during `npm run dev`, alongside the page
export default defineConfig({ plugins: [cloudflare()] });
