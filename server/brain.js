import { decisionSchema, normaliseDecision } from "../shared/decision.js";
import { SYSTEM_PROMPT } from "./persona.js";

export const DEFAULT_MODEL = "claude-opus-5-6";

/** Turns a validated request into API turns. */
export function buildMessages({ event, history, context }) {
  const now = { event: event.type, ...context };
  const said = event.type === "reply" ? `\n\nThe visitor says: ${event.text}` : "";
  return [
    ...history.map((t) => ({ role: t.role, content: t.text })),
    { role: "user", content: `<situation>${JSON.stringify(now)}</situation>${said}` },
  ];
}

export function createBrain({ client, model = DEFAULT_MODEL }) {
  // Haiku has no server-side refusal fallback
  const fallback = model.includes("haiku")
    ? {}
    : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };

  return {
    async decide(request) {
      const response = await client.beta.messages.create(
        {
          model,
          max_tokens: 4000,
          system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
          output_config: { effort: "low", format: { type: "json_schema", schema: decisionSchema } },
          messages: buildMessages(request),
          ...fallback,
        },
        { timeout: 20_000, maxRetries: 1 }
      );
      if (response.stop_reason !== "end_turn") throw new Error(`no usable reply: ${response.stop_reason}`);
      const json = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
      const decision = normaliseDecision(JSON.parse(json));
      if (!decision) throw new Error("no usable reply: empty line");
      return decision;
    },
  };
}
