import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { createTypist } from "../src/companion/typist.ts";

/** One small step at a time, so timers set along the way fire when they should. */
const advance = (t: TestContext, ms: number) => {
  for (let i = 0; i < ms; i += 10) t.mock.timers.tick(10);
};

function setup() {
  let shown: string[] = [];
  let done = 0;
  const typist = createTypist({
    add: (word) => shown.push(word),
    clear: () => {
      shown = [];
    },
    onTalking: () => {},
  });
  return { typist, text: () => shown.join(" "), finish: (line: string) => typist.finish(line, () => done++), done: () => done };
}

test("waits for whole words, carries on as they arrive, and finishes once", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const s = setup();
  s.typist.hear("Hey du");
  advance(t, 5000);
  assert.equal(s.text(), "Hey");
  s.typist.hear("Hey dude, what");
  advance(t, 5000);
  assert.equal(s.text(), "Hey dude,");
  s.finish("Hey dude, what now?");
  assert.equal(s.done(), 0);
  advance(t, 5000);
  assert.equal(s.text(), "Hey dude, what now?");
  assert.equal(s.done(), 1);
});

test("starts again if the finished line is a different one", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const s = setup();
  s.typist.hear("So here is a thing ");
  advance(t, 200);
  s.finish("Dude. Quick question…");
  advance(t, 5000);
  assert.equal(s.text(), "Dude. Quick question…");
  assert.equal(s.done(), 1);
});

test("holds his breath before the bombshell, and stops when told", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const s = setup();
  s.finish("So… boom");
  advance(t, 900);
  assert.equal(s.text(), "So…");
  s.typist.stop();
  advance(t, 5000);
  assert.equal(s.text(), "So…");
  assert.equal(s.done(), 0);
});
