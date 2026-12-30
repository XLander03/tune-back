import test from "node:test";
import assert from "node:assert/strict";
import { createIdleWatcher } from "../src/companion/idle.js";

function setup(options = {}) {
  const s = { time: 0, blocked: false, fired: [] };
  s.watcher = createIdleWatcher({ seconds: 10, now: () => s.time, isBlocked: () => s.blocked, onIdle: (n) => s.fired.push(n), ...options });
  s.run = (seconds) => {
    for (let i = 0; i < seconds; i++) {
      s.time += 1000;
      s.watcher.tick();
    }
  };
  return s;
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
  s.blocked = true;
  s.run(60);
  s.blocked = false;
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
