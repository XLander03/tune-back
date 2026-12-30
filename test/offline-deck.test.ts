import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTER_IDS, LIMITS, normaliseDecision } from "../shared/decision.ts";
import { createOfflineBrain, DECK } from "../src/companion/offline-deck.ts";

function fakeMemory() {
  let asked: string[] = [];
  return {
    get asked() {
      return asked;
    },
    markAsked: (id: string) => {
      asked.push(id);
    },
    resetAsked: () => {
      asked = [];
    },
  };
}

test("never repeats a question until the deck runs out", () => {
  const memory = fakeMemory();
  const brain = createOfflineBrain(memory);
  for (let i = 0; i < DECK.length; i++) brain.decide({ event: { type: "idle" }, context: { chapter: null } });
  assert.equal(new Set(memory.asked).size, DECK.length);
  assert.ok(brain.decide({ event: { type: "idle" }, context: { chapter: null } }).line);
});

test("prefers a question that suits the chapter", () => {
  const memory = fakeMemory();
  createOfflineBrain(memory).decide({ event: { type: "idle" }, context: { chapter: "carbon" } });
  assert.deepEqual(memory.asked, ["price-of-air"]);
});

test("a chat goes question, two deeper follow-ups, goodbye", () => {
  const brain = createOfflineBrain(fakeMemory());
  const reply = { event: { type: "reply" as const, text: "hm" }, context: { chapter: null } };
  assert.equal(brain.decide({ event: { type: "poke" }, context: { chapter: null } }).replies.length, 3);
  const [first, second] = [brain.decide(reply).line, brain.decide(reply).line];
  assert.notEqual(first, second);
  assert.equal(brain.decide(reply).gesture, "wave");
});

test("every card fits the contract", () => {
  for (const card of DECK) {
    assert.ok(
      card.near.every((id) => CHAPTER_IDS.includes(id)),
      card.id,
    );
    assert.ok(card.ask.length + 130 < LIMITS.line, card.id);
    assert.ok(card.thought.length <= LIMITS.thought, card.id);
    assert.equal(card.follow.length, 2, card.id);
    assert.ok(
      card.follow.every((line) => line.length < LIMITS.line),
      card.id,
    );
    assert.deepEqual(normaliseDecision({ line: card.ask, replies: card.replies })?.replies, card.replies);
  }
});
