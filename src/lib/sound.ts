import type { Feel } from "./haptics.ts";
import { pluck, VOICES } from "./voices.ts";

const KEY = "tune-back:sound";
const VOLUME = 0.7;

function readChoice() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

/** Now, or a moment later if the audio is only just starting, so the first click isn't swallowed. */
const soon = (ctx: AudioContext) => ctx.currentTime + (ctx.currentTime < 0.1 ? 0.06 : 0);

/** One mixer for the whole site. On unless the visitor has muted it, and they stay in charge of that. */
function createSound() {
  let on = readChoice();
  let desk: { ctx: AudioContext; out: GainNode } | null = null;
  const listeners: ((on: boolean) => void)[] = [];

  /** Browsers only allow sound once the visitor has clicked, tapped or pressed a key. */
  function ready() {
    if (!on || !(navigator.userActivation?.hasBeenActive ?? true)) return null;
    if (!desk) {
      const ctx = new AudioContext({ latencyHint: "interactive" });
      const out = ctx.createGain();
      out.gain.value = VOLUME;
      out.connect(ctx.destination);
      desk = { ctx, out };
    }
    if (desk.ctx.state !== "running") desk.ctx.resume().catch(() => {});
    return desk;
  }

  return {
    get on() {
      return on;
    },
    /** Wakes the audio up on the first touch, so the first sound isn't late. */
    wake() {
      ready();
    },
    play(name: Feel) {
      const d = ready();
      if (d) VOICES[name](d, soon(d.ctx));
    },
    pluck(height: number) {
      const d = ready();
      if (d) pluck(d, soon(d.ctx), height);
    },
    toggle() {
      on = !on;
      try {
        localStorage.setItem(KEY, on ? "on" : "off");
      } catch {
        // Private browsing: the choice lasts for this visit
      }
      if (desk) desk.out.gain.setTargetAtTime(on ? VOLUME : 0, desk.ctx.currentTime, 0.01); // Cuts off anything still playing
      for (const fn of listeners) fn(on);
      return on;
    },
    /** Calls back now, and whenever sound is turned on or off. */
    watch(fn: (on: boolean) => void) {
      listeners.push(fn);
      fn(on);
    },
  };
}

export const sound = createSound();
