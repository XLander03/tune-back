/**
 * The contract between Spool's brain (the Worker) and his body (the browser).
 * The model is asked for this shape; the browser only ever acts on a decision
 * that has been through normaliseDecision().
 */
export const CHAPTER_IDS = ["childhood", "2020", "college", "2024", "carbon", "2025", "2026", "yours"] as const;
export const MOODS = ["curious", "playful", "deep", "warm", "smug"] as const;
export const GESTURES = ["none", "wave", "bounce", "ponder", "spin"] as const;
export const EVENT_TYPES = ["idle", "poke", "reply"] as const;
const SCREENS = ["opening", "chapter"] as const;

export type ChapterId = (typeof CHAPTER_IDS)[number];
export type Mood = (typeof MOODS)[number];
export type Gesture = (typeof GESTURES)[number];

export interface Decision {
  thought: string;
  line: string;
  mood: Mood;
  gesture: Gesture;
  tuneTo: ChapterId | null;
  replies: string[];
  remember: string;
}

export interface CompanionEvent {
  type: (typeof EVENT_TYPES)[number];
  text?: string;
}

export interface Turn {
  role: "user" | "assistant";
  text: string;
}

export interface VisitorContext {
  screen: (typeof SCREENS)[number];
  chapter: ChapterId | null;
  beat: number | null;
  idleSeconds: number;
  visits: number;
  timesWebbed: number;
  hour: number;
  explored: ChapterId[];
  memories: string[];
}

export interface CompanionRequest {
  event: CompanionEvent;
  history: Turn[];
  context: VisitorContext;
}

/** One line of the newline-delimited JSON the API streams back. "done" is always the last word. */
export type StreamMessage =
  { type: "thought"; text: string } | { type: "line"; text: string } | { type: "done"; decision: Decision } | { type: "error" };

export const LIMITS = {
  line: 420,
  thought: 120,
  reply: 48,
  remember: 120,
  visitorText: 400,
  history: 12,
  memories: 8,
};

/** Order matters: the thought and line come first so they can be shown while the rest is written. */
export const decisionSchema = {
  type: "object",
  additionalProperties: false,
  required: ["thought", "line", "mood", "gesture", "tuneTo", "replies", "remember"],
  properties: {
    thought: { type: "string", description: "A short musing shown in a thought bubble before you speak. Under 12 words." },
    line: { type: "string", description: "What you say out loud. One to four short sentences." },
    mood: { type: "string", enum: [...MOODS] },
    gesture: { type: "string", enum: [...GESTURES] },
    tuneTo: { type: "string", enum: ["none", ...CHAPTER_IDS], description: "Offer to take the visitor to this chapter, or none." },
    replies: {
      type: "array",
      items: { type: "string" },
      description: "Two or three things the visitor might say back, each under 6 words.",
    },
    remember: { type: "string", description: "One short fact about this visitor worth keeping, or an empty string." },
  },
};

type Loose = Record<string, unknown>;

const record = (v: unknown): Loose => (typeof v === "object" && v !== null ? (v as Loose) : {});
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const count = (v: unknown, max: number) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v as number))) : 0);
const isOneOf = <T extends string>(v: unknown, options: readonly T[]): v is T => options.includes(v as T);
const oneOf = <T extends string, F>(v: unknown, options: readonly T[], fallback: F): T | F => (isOneOf(v, options) ? v : fallback);

/** Returns a safe decision, or null when there is nothing to say. */
export function normaliseDecision(input: unknown): Decision | null {
  const raw = record(input);
  const line = text(raw.line, LIMITS.line);
  if (!line) return null;
  return {
    thought: text(raw.thought, LIMITS.thought),
    line,
    mood: oneOf(raw.mood, MOODS, "curious"),
    gesture: oneOf(raw.gesture, GESTURES, "none"),
    tuneTo: oneOf(raw.tuneTo, CHAPTER_IDS, null),
    replies: list(raw.replies)
      .map((r) => text(r, LIMITS.reply))
      .filter(Boolean)
      .slice(0, 3),
    remember: text(raw.remember, LIMITS.remember),
  };
}

/** Validates an untrusted request body. Returns null when it is not usable. */
export function normaliseRequest(input: unknown): CompanionRequest | null {
  const raw = record(input);
  const event = record(raw.event);
  if (!isOneOf(event.type, EVENT_TYPES)) return null;
  const said = text(event.text, LIMITS.visitorText);
  if (event.type === "reply" && !said) return null;

  const history: Turn[] = [];
  for (const turn of list(raw.history).map(record)) {
    const words = text(turn.text, LIMITS.line);
    if (words && isOneOf(turn.role, ["user", "assistant"] as const)) history.push({ role: turn.role, text: words });
  }
  const recent = history.slice(-LIMITS.history);
  while (recent[0]?.role === "assistant") recent.shift(); // A conversation has to open with the visitor

  const ctx = record(raw.context);
  return {
    event: { type: event.type, text: said },
    history: recent,
    context: {
      screen: oneOf(ctx.screen, SCREENS, "opening"),
      chapter: oneOf(ctx.chapter, CHAPTER_IDS, null),
      beat: count(ctx.beat, 20),
      idleSeconds: count(ctx.idleSeconds, 3600),
      visits: count(ctx.visits, 9999),
      timesWebbed: count(ctx.timesWebbed, 99),
      hour: count(ctx.hour, 23),
      explored: list(ctx.explored)
        .filter((id) => isOneOf(id, CHAPTER_IDS))
        .slice(0, 8),
      memories: list(ctx.memories)
        .map((m) => text(m, LIMITS.remember))
        .filter(Boolean)
        .slice(-LIMITS.memories),
    },
  };
}
