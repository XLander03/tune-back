import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { normaliseRequest, type StreamMessage } from "../shared/decision.ts";
import type { Brain } from "./brain.ts";

const MAX_BODY = 16_384;

export interface AppOptions {
  /** Null when no API key is set: the browser then uses its built-in questions. */
  brain: Brain | null;
  /** Counts a reply against the limits. False means not now. */
  allow: (visitor: string) => Promise<boolean> | boolean;
  allowedOrigins?: string[];
  log?: (message: string) => void;
}

function isOurs(origin: string | undefined, url: string, allowed: string[]) {
  if (!origin || allowed.includes(origin)) return true;
  try {
    return new URL(origin).host === new URL(url).host;
  } catch {
    return false;
  }
}

const describe = (err: unknown) => {
  const status = err instanceof Error && "status" in err ? ` ${err.status}` : "";
  return `[companion]${status} ${err instanceof Error ? err.message : String(err)}`;
};

/** Sends messages as they come, one JSON object per line. Leaving early stops the model too. */
function streamLines(first: StreamMessage, rest: AsyncGenerator<StreamMessage, void>, log: (message: string) => void) {
  const encoder = new TextEncoder();
  const encode = (message: StreamMessage) => encoder.encode(`${JSON.stringify(message)}\n`);
  let left = false;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encode(first));
    },
    async pull(controller) {
      try {
        const { value, done } = await rest.next();
        if (left) return;
        if (done) controller.close();
        else controller.enqueue(encode(value));
      } catch (err) {
        if (left) return;
        log(describe(err));
        controller.enqueue(encode({ type: "error" }));
        controller.close();
      }
    },
    async cancel() {
      left = true;
      await rest.return();
    },
  });
}

export function createApp({ brain, allow, allowedOrigins = [], log = console.error }: AppOptions) {
  const app = new Hono();

  app.use("/api/*", async (c, next) => {
    if (!isOurs(c.req.header("Origin"), c.req.url, allowedOrigins)) return c.json({ error: "forbidden" }, 403);
    await next();
    c.header("Cache-Control", "no-store");
  });

  app.post("/api/companion", bodyLimit({ maxSize: MAX_BODY, onError: (c) => c.json({ error: "too_large" }, 413) }), async (c) => {
    const request = normaliseRequest(await c.req.json().catch(() => null));
    if (!request) return c.json({ error: "bad_request" }, 400);
    if (!brain) return c.json({ error: "brain_unavailable" }, 503);

    try {
      // Cloudflare sets this header itself, so a visitor can't fake it
      if (!(await allow(c.req.header("CF-Connecting-IP") ?? "local"))) return c.json({ error: "slow_down" }, 429);
      const messages = brain.reply(request);
      const first = await messages.next(); // Wait for a sign of life, so an outage is still a plain 503
      if (first.done) throw new Error("no usable reply: nothing sent");
      return c.body(streamLines(first.value, messages, log), 200, { "Content-Type": "application/x-ndjson; charset=utf-8" });
    } catch (err) {
      log(describe(err));
      return c.json({ error: "brain_unavailable" }, 503);
    }
  });

  app.all("/api/companion", (c) => c.json({ error: "method_not_allowed" }, 405));
  app.notFound((c) => c.json({ error: "not_found" }, 404));
  return app;
}
