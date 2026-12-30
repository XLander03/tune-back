/**
 * The contract between the companion's brain and its body.
 * The server asks the model for this shape; the browser only ever acts on a
 * decision that has been through normaliseDecision().
 */
export const CHAPTER_IDS = ["childhood", "2020", "college", "2024", "carbon", "2025", "2026", "yours"];
export const MOODS = ["curious", "playful", "deep", "warm", "smug"];
export const GESTURES = ["none", "wave", "bounce", "ponder", "spin"];
export const EVENT_TYPES = ["idle", "poke", "reply"];

export const LIMITS = {
  line: 420,
  thought: 120,
  reply: 48,
  remember: 120,
  visitorText: 400,
  history: 12,
  memories: 8,
};

export const decisionSchema = {
  type: "object",
  additionalProperties: false,
  required: ["thought", "line", "mood", "gesture", "tuneTo", "replies", "remember"],
  properties: {
    thought: { type: "string", description: "A short musing shown in a thought bubble before you speak. Under 12 words." },
    line: { type: "string", description: "What you say out loud. One to four short sentences." },
    mood: { type: "string", enum: MOODS },
    gesture: { type: "string", enum: GESTURES },
    tuneTo: { type: "string", enum: ["none", ...CHAPTER_IDS], description: "Offer to take the visitor to this chapter, or none." },
    replies: { type: "array", items: { type: "string" }, description: "Two or three things the visitor might say back, each under 6 words." },
    remember: { type: "string", description: "One short fact about this visitor worth keeping, or an empty string." },
  },
};

const text = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);

/** Returns a safe decision, or null when there is nothing to say. */
export function normaliseDecision(raw) {
  const line = text(raw?.line, LIMITS.line);
  if (!line) return null;
  return {
    thought: text(raw.thought, LIMITS.thought),
    line,
    mood: oneOf(raw.mood, MOODS, "curious"),
    gesture: oneOf(raw.gesture, GESTURES, "none"),
    tuneTo: oneOf(raw.tuneTo, CHAPTER_IDS, null),
    replies: (Array.isArray(raw.replies) ? raw.replies : []).map((r) => text(r, LIMITS.reply)).filter(Boolean).slice(0, 3),
    remember: text(raw.remember, LIMITS.remember),
  };
}

const count = (v, max) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);

/** Validates an untrusted request body. Returns null when it is not usable. */
export function normaliseRequest(raw) {
  const type = raw?.event?.type;
  if (!EVENT_TYPES.includes(type)) return null;
  const said = text(raw.event.text, LIMITS.visitorText);
  if (type === "reply" && !said) return null;

  const history = (Array.isArray(raw.history) ? raw.history : [])
    .filter((t) => t && (t.role === "user" || t.role === "assistant"))
    .map((t) => ({ role: t.role, text: text(t.text, LIMITS.line) }))
    .filter((t) => t.text)
    .slice(-LIMITS.history);
  while (history[0]?.role === "assistant") history.shift(); // A conversation has to open with the visitor

  const ctx = raw.context ?? {};
  return {
    event: { type, text: said },
    history,
    context: {
      screen: oneOf(ctx.screen, ["opening", "chapter"], "opening"),
      chapter: oneOf(ctx.chapter, CHAPTER_IDS, null),
      beat: count(ctx.beat, 20),
      idleSeconds: count(ctx.idleSeconds, 3600),
      visits: count(ctx.visits, 9999),
      timesWebbed: count(ctx.timesWebbed, 99),
      hour: count(ctx.hour, 23),
      explored: (Array.isArray(ctx.explored) ? ctx.explored : []).filter((id) => CHAPTER_IDS.includes(id)).slice(0, 8),
      memories: (Array.isArray(ctx.memories) ? ctx.memories : []).map((m) => text(m, LIMITS.remember)).filter(Boolean).slice(-LIMITS.memories),
    },
  };
}
