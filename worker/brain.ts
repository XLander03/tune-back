import type Anthropic from "@anthropic-ai/sdk";
import { type CompanionRequest, type Decision, decisionSchema, normaliseDecision, type StreamMessage } from "../shared/decision.ts";
import { readDraft } from "./draft.ts";
import { SYSTEM_PROMPT } from "./persona.ts";

export const DEFAULT_MODEL = "claude-opus-5-6";

type MessagesApi = Anthropic["beta"]["messages"];
type StreamParams = Parameters<MessagesApi["stream"]>[0];

/** The slice of the SDK the brain uses, so tests can stand in for it. */
export interface ModelClient {
  beta: { messages: Pick<MessagesApi, "stream"> };
}

export interface Brain {
  /** Streams the reply as it is written. Throws rather than finishing without a valid decision. */
  reply(request: CompanionRequest): AsyncGenerator<StreamMessage, void>;
}

/** Turns a validated request into API turns. */
export function buildMessages({ event, history, context }: CompanionRequest): StreamParams["messages"] {
  const now = { event: event.type, ...context };
  const said = event.type === "reply" ? `\n\nThe visitor says: ${event.text}` : "";
  return [
    ...history.map((t) => ({ role: t.role, content: t.text })),
    { role: "user" as const, content: `<situation>${JSON.stringify(now)}</situation>${said}` },
  ];
}

/** If a second model took over part-way, its reply may stand alone or complete the first one's. */
function parseReply(whole: string, sinceFallback: string): Decision | null {
  for (const json of [whole, sinceFallback]) {
    try {
      return normaliseDecision(JSON.parse(json));
    } catch {
      // Try the next reading
    }
  }
  return null;
}

export function createBrain({ client, model = DEFAULT_MODEL }: { client: ModelClient; model?: string }): Brain {
  // Haiku has no server-side refusal fallback
  const fallback: Partial<StreamParams> = model.includes("haiku")
    ? {}
    : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };

  return {
    async *reply(request) {
      const stream = client.beta.messages.stream(
        {
          model,
          max_tokens: 4000,
          system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
          output_config: { effort: "low", format: { type: "json_schema", schema: decisionSchema } },
          messages: buildMessages(request),
          ...fallback,
        },
        { timeout: 20_000, maxRetries: 1 },
      );

      let whole = "";
      let sinceFallback = "";
      let handedOver = false;
      let thoughtSent = false;
      let lineSent = 0;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_start" && event.content_block.type === "fallback") {
            handedOver = whole !== "";
            sinceFallback = "";
          }
          if (event.type !== "content_block_delta" || event.delta.type !== "text_delta") continue;
          whole += event.delta.text;
          sinceFallback += event.delta.text;
          if (handedOver) continue; // Half of one reply and half of another: wait for the checked version

          const draft = readDraft(whole);
          if (draft.thought && !thoughtSent) {
            thoughtSent = true;
            yield { type: "thought", text: draft.thought };
          }
          if (draft.line.length > lineSent) {
            yield { type: "line", text: draft.line.slice(lineSent) };
            lineSent = draft.line.length;
          }
        }
        const { stop_reason } = await stream.finalMessage();
        if (stop_reason !== "end_turn") throw new Error(`no usable reply: ${stop_reason}`);
        const decision = parseReply(whole, sinceFallback);
        if (!decision) throw new Error("no usable reply: empty or malformed");
        yield { type: "done", decision };
      } finally {
        stream.abort(); // The visitor may have left before the end
      }
    },
  };
}
