import type { Timer } from "../lib/dom.ts";

interface TypistOptions {
  add: (word: string) => void;
  clear: () => void;
  onTalking: (yes: boolean) => void;
}

const split = (text: string) => text.split(/\s+/).filter(Boolean);

/** How long to hold after a word: he pauses for breath at punctuation, and longest before a bombshell. */
export const breath = (word: string) => (/…$/.test(word) ? 950 : /[.?!]$/.test(word) ? 300 : /,$/.test(word) ? 160 : 58);

/**
 * Says words one at a time, at a talking pace, while more of them may still be arriving.
 * If the text changes under him, he starts the line again.
 */
export function createTypist({ add, clear, onTalking }: TypistOptions) {
  let words: string[] = [];
  let said: string[] = [];
  let timer: Timer;
  let whenDone: (() => void) | null = null;

  function next() {
    timer = undefined;
    if (said.length < words.length) {
      const word = words[said.length];
      said.push(word);
      add(word);
      onTalking(true);
      timer = setTimeout(next, breath(word));
      return;
    }
    onTalking(false);
    const done = whenDone;
    whenDone = null;
    done?.();
  }

  function update(latest: string[]) {
    words = latest;
    if (said.some((word, i) => word !== words[i])) {
      clearTimeout(timer);
      timer = undefined;
      said = [];
      clear();
    }
    if (timer === undefined) next();
  }

  return {
    /** The line so far. The last word may be cut off, so it waits for the space after it. */
    hear(text: string) {
      const complete = text.search(/\s\S*$/);
      if (complete > 0) update(split(text.slice(0, complete)));
    },
    finish(text: string, done: () => void) {
      whenDone = done;
      update(split(text));
    },
    stop() {
      clearTimeout(timer);
      timer = undefined;
      words = [];
      said = [];
      whenDone = null;
      onTalking(false);
    },
  };
}
