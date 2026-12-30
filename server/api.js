import Anthropic from "@anthropic-ai/sdk";
import { normaliseRequest } from "../shared/decision.js";
import { createBrain, DEFAULT_MODEL } from "./brain.js";
import { createLimiter } from "./limits.js";

const MAX_BODY = 16_384;

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new Error("body too large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sameOrigin(req, allowed) {
  const origin = req.headers.origin;
  if (!origin || allowed.includes(origin)) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

/** Handles POST /api/companion. Shared by the production server and the Vite dev server. */
export function createApi({ brain, limiter, allowedOrigins = [], trustProxy = false, log = console.error }) {
  return async function handle(req, res) {
    if (req.method !== "POST") return send(res, 405, { error: "method_not_allowed" });
    if (!sameOrigin(req, allowedOrigins)) return send(res, 403, { error: "forbidden" });

    let request = null;
    try {
      request = normaliseRequest(await readJson(req));
    } catch {
      // Falls through to the 400 below
    }
    if (!request) return send(res, 400, { error: "bad_request" });

    // The last X-Forwarded-For entry is the one our own proxy added
    const forwarded = trustProxy && String(req.headers["x-forwarded-for"] ?? "").split(",").at(-1).trim();
    if (!limiter.take(forwarded || req.socket.remoteAddress)) return send(res, 429, { error: "slow_down" });

    try {
      send(res, 200, await brain.decide(request));
    } catch (err) {
      if (err instanceof Anthropic.APIError) log(`[companion] API error ${err.status ?? ""}: ${err.message}`);
      else log(`[companion] ${err.message}`);
      send(res, 503, { error: "brain_unavailable" });
    }
  };
}

export function createApiFromEnv(env = process.env) {
  // Credentials come from ANTHROPIC_API_KEY
  const client = new Anthropic();
  return createApi({
    brain: createBrain({ client, model: env.COMPANION_MODEL || DEFAULT_MODEL }),
    limiter: createLimiter({ perDay: Number(env.COMPANION_DAILY_LIMIT) || 500 }),
    allowedOrigins: (env.COMPANION_ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean),
    trustProxy: env.COMPANION_TRUST_PROXY === "1",
  });
}
