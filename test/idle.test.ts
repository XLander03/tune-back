import assert from "node:assert/strict";
import test from "node:test";
import { createIdleWatcher } from "../src/companion/idle.ts";

function setup(options: { maxFires?: number } = {}) {
  const state = { time: 0, blocked: false };
  const fired: number[] = [];
  const watcher = createIdleWatcher({
    seconds: 10,
    now: () => state.time,
    isBlocked: () => state.blocked,
    onIdle: (n) => fired.push(n),
    ...options,
  });
  const run = (seconds: number) => {
    for (let i = 0; i < seconds; i++) {
      state.time += 1000;
      watcher.tick();
    }
  };
  return { state, fired, watcher, run };
}

test("fires after the quiet period, and activity resets it", () => {
  const s = setup();
  s.run(9);
  s.watcher.activity();
  s.run(9);
  assert.equal(s.fired.length, 0);
  s.run(1);
  assert.deepEqual(s.fired, [10]);
});

test("blocked time does not count as idling", () => {
  const s = setup();
  s.state.blocked = true;
  s.run(60);
  s.state.blocked = false;
  s.run(9);
  assert.equal(s.fired.length, 0);
  s.run(1);
  assert.equal(s.fired.length, 1);
});

test("snooze doubles the wait and welcome restores it", () => {
  const s = setup();
  s.watcher.snooze();
  s.run(19);
  assert.equal(s.fired.length, 0);
  s.run(1);
  assert.equal(s.fired.length, 1);
  s.watcher.welcome();
  s.run(10);
  assert.equal(s.fired.length, 2);
});

test("stops at the cap", () => {
  const s = setup({ maxFires: 2 });
  s.run(100);
  assert.equal(s.fired.length, 2);
});
