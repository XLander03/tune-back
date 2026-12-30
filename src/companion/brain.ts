import {
  type CompanionEvent,
  type Decision,
  LIMITS,
  normaliseDecision,
  type StreamMessage,
  type Turn,
  type VisitorContext,
} from "../../shared/decision.ts";
import { readLines } from "./lines.ts";
import type { Memory } from "./memory.ts";
import { createOfflineBrain } from "./offline-deck.ts";

const TIMEOUT_MS = 24_000;

/** `live` tells a reply written for this visitor from a built-in one. */
export type Reply = Decision & { live: boolean };

/** What he has said so far, while the rest is still being written. */
export interface Draft {
  thought: string;
  line: string;
}

/**
 * Asks the server what to do next. If it can't answer, or stops half-way, the
 * built-in deck does, so there is always something to say.
 */
export function createBrain(memory: Memory) {
  const offline = createOfflineBrain(memory);
  const history: Turn[] = [];
  let retryAt = 0;

  const remember = (role: Turn["role"], text: string) => {
    history.push({ role, text });
    if (history.length > LIMITS.history) history.splice(0, history.length - LIMITS.history);
  };

  async function askServer(event: CompanionEvent, context: VisitorContext, signal: AbortSignal, onDraft: (draft: Draft) => void) {
    const res = await fetch("/api/companion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, context, history }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
    if (!res.ok || !res.body) throw new Error(`companion API ${res.status}`);

    const draft: Draft = { thought: "", line: "" };
    for await (const text of readLines(res.body)) {
      const message = JSON.parse(text) as StreamMessage;
      if (message.type === "error") break;
      if (message.type === "done") {
        const decision = normaliseDecision(message.decision);
        if (decision) return decision;
        break;
      }
      draft[message.type] += message.text;
      onDraft({ thought: draft.thought.slice(0, LIMITS.thought), line: draft.line.slice(0, LIMITS.line) });
    }
    throw new Error("companion API stopped before finishing");
  }

  return {
    async think(event: CompanionEvent, context: VisitorContext, signal: AbortSignal, onDraft: (draft: Draft) => void): Promise<Reply> {
      let reply: Reply | null = null;
      if (Date.now() >= retryAt) {
        try {
          reply = { ...(await askServer(event, context, signal, onDraft)), live: true };
        } catch (err) {
          if (signal.aborted) throw err;
          console.info("[Spool] Using built-in questions:", err instanceof Error ? err.message : err);
          retryAt = Date.now() + 60_000;
        }
      }
      reply ??= { ...offline.decide({ event, context }), live: false };

      remember("user", event.text || `(${event.type})`);
      remember("assistant", reply.line);
      if (reply.remember) memory.note(reply.remember);
      return reply;
    },
  };
}
