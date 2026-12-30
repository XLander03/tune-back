import type { Chapter } from "../content/types.ts";

/** Everything the player announces. The companion listens; neither imports the other. */
interface PlayerEvents {
  opening: undefined;
  rewind: undefined;
  "rewind-end": undefined;
  era: Chapter;
  beat: { chapter: Chapter; beatIdx: number };
}

const target = new EventTarget();

export function emit<K extends keyof PlayerEvents>(name: K, ...[detail]: PlayerEvents[K] extends undefined ? [] : [PlayerEvents[K]]) {
  target.dispatchEvent(new CustomEvent(name, { detail }));
}

export function on<K extends keyof PlayerEvents>(name: K, fn: (detail: PlayerEvents[K]) => void) {
  target.addEventListener(name, (e) => fn((e as CustomEvent<PlayerEvents[K]>).detail));
}
