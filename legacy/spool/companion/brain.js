import { LIMITS, normaliseDecision } from "../../shared/decision.js";
import { createOfflineBrain } from "./offline-deck.js";

const TIMEOUT_MS = 24_000;

/**
 * Asks the server what to do next. If it can't answer, the built-in deck does,
 * so there is always something to say. `live` on the result tells the two apart.
 */
export function createBrain(memory) {
  const offline = createOfflineBrain(memory);
  const history = [];
  let retryAt = 0;

  const remember = (role, text) => {
    history.push({ role, text });
    if (history.length > LIMITS.history) history.splice(0, history.length - LIMITS.history);
  };

  async function askServer(event, context, signal) {
    const res = await fetch("/api/companion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, context, history }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
    if (!res.ok) throw new Error(`companion API ${res.status}`);
    const decision = normaliseDecision(await res.json());
    if (!decision) throw new Error("companion API returned nothing to say");
    return decision;
  }

  return {
    async think(event, context, signal) {
      let decision = null;
      if (Date.now() >= retryAt) {
        try {
          decision = { ...(await askServer(event, context, signal)), live: true };
        } catch (err) {
          if (signal.aborted) throw err;
          console.info("[Spool] Using built-in questions:", err.message);
          retryAt = Date.now() + 60_000;
        }
      }
      decision ??= { ...offline.decide({ event, context }), live: false };

      remember("user", event.type === "reply" ? event.text : `(${event.type})`);
      remember("assistant", decision.line);
      if (decision.remember) memory.note(decision.remember);
      return decision;
    },
  };
}
