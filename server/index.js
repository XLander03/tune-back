import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createApiFromEnv } from "./api.js";

const DIST = path.join(import.meta.dirname, "..", "dist");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

const api = createApiFromEnv();

async function serveStatic(req, res) {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    const file = path.join(DIST, pathname === "/" ? "index.html" : decodeURIComponent(pathname));
    if (!file.startsWith(DIST + path.sep)) throw new Error("outside dist");
    const body = await readFile(file);
    const hashed = pathname.startsWith("/assets/");
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "Cache-Control": hashed ? "public, max-age=31536000, immutable" : "no-cache",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
}

const port = Number(process.env.PORT) || 3000;
http
  .createServer((req, res) => (req.url.split("?")[0] === "/api/companion" ? api(req, res) : serveStatic(req, res)))
  .listen(port, () => console.log(`tune-back is playing on http://localhost:${port}`));
