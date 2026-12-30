/** Vibration patterns in milliseconds: buzz, gap, buzz... */
export const FEEL = {
  /** A fine notch as a knob turns, or a plucked strand. */
  tick: [8],
  /** Any button. */
  press: [12],
  /** A chapter or story beat clicking into place. */
  detent: [20],
  /** The knob won't turn any further. */
  stop: [34],
  /** The tape running backwards, faster and then slowing. */
  rewind: [14, 90, 12, 60, 10, 40, 10, 30, 10, 30, 10, 40, 12, 60, 14, 90, 16],
  /** The tape stopping. */
  clunk: [30],
  /** "Psst." */
  psst: [16, 70, 16],
  /** Spool dropping onto the end of his thread. */
  drop: [26, 60, 10],
  /** Breaking out of the web. */
  free: [10, 30, 10, 30, 36],
} satisfies Record<string, number[]>;

export type Feel = keyof typeof FEEL;

/** Knob feedback only makes sense under a hand: autoplay and settling animations stay silent. */
const NEEDS_TOUCH: Feel[] = ["tick", "detent", "stop"];
const HAND_LINGERS = 700;

interface HapticsOptions {
  play: (name: Feel) => void;
  /** Nobody is there to notice. */
  isQuiet: () => boolean;
  now?: () => number;
}

/** Decides what is worth feeling and hearing. Pure logic: `play` does the buzzing and clicking. */
export function createHaptics({ play, isQuiet, now = () => performance.now() }: HapticsOptions) {
  let touchedAt = Number.NEGATIVE_INFINITY;
  return {
    /** The visitor just did something. */
    touched() {
      touchedAt = now();
    },
    feel(name: Feel) {
      if (isQuiet() || (NEEDS_TOUCH.includes(name) && now() - touchedAt > HAND_LINGERS)) return;
      play(name);
    },
  };
}

/** Which of the `perUnit` notches a knob is resting on. */
export const notch = (value: number, perUnit: number) => Math.round(value * perUnit);
