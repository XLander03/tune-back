import assert from "node:assert/strict";
import test from "node:test";
import { createHaptics, type Feel, notch } from "../src/lib/haptics.ts";

function setup() {
  const state = { time: 5000, quiet: false };
  const played: Feel[] = [];
  const haptics = createHaptics({ play: (p) => played.push(p), isQuiet: () => state.quiet, now: () => state.time });
  return { state, played, ...haptics };
}

test("knob clicks are felt under a hand, not during autoplay", () => {
  const s = setup();
  s.feel("detent");
  assert.equal(s.played.length, 0);
  s.touched();
  s.feel("detent");
  s.state.time += 5000;
  s.feel("detent");
  assert.deepEqual(s.played, ["detent"]);
});

test("Spool can nudge a visitor who has gone still, but not one who has left the tab", () => {
  const s = setup();
  s.feel("psst");
  s.state.quiet = true;
  s.feel("psst");
  assert.deepEqual(s.played, ["psst"]);
});

test("a chapter's worth of turning passes the right number of notches", () => {
  const seen = new Set<number>();
  for (let v = 2; v <= 3; v += 0.01) seen.add(notch(v, 4));
  assert.equal(seen.size, 5);
});
