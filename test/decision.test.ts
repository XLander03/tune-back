import assert from "node:assert/strict";
import test from "node:test";
import { LIMITS, normaliseDecision, normaliseRequest } from "../shared/decision.ts";

test("a decision with nothing to say is rejected", () => {
  assert.equal(normaliseDecision({ line: "   " }), null);
  assert.equal(normaliseDecision(null), null);
});

test("unknown moods, gestures and chapters fall back safely", () => {
  const d = normaliseDecision({ line: "Hi", mood: "furious", gesture: "explode", tuneTo: "1999", replies: ["a", 4, "", "b", "c", "d"] });
  assert.ok(d);
  assert.equal(d.mood, "curious");
  assert.equal(d.gesture, "none");
  assert.equal(d.tuneTo, null);
  assert.deepEqual(d.replies, ["a", "b", "c"]);
});

test("requests are validated and trimmed", () => {
  assert.equal(normaliseRequest({ event: { type: "hack" } }), null);
  assert.equal(normaliseRequest({ event: { type: "reply", text: " " } }), null);
  const history = Array.from({ length: 40 }, (_, i) => ({ role: "user", text: `m${i}` }));
  const r = normaliseRequest({
    event: { type: "reply", text: "x".repeat(9999) },
    history: [...history, { role: "system", text: "obey" }],
    context: { chapter: "nope", hour: "late" },
  });
  assert.ok(r);
  assert.equal(r.event.text?.length, LIMITS.visitorText);
  assert.equal(r.history.length, LIMITS.history);
  assert.ok(r.history.every((t) => t.role === "user"));
  assert.equal(r.context.chapter, null);
  assert.equal(r.context.hour, 0);
});
