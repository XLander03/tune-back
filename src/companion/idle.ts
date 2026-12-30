interface IdleOptions {
  seconds: number;
  backoff?: number;
  maxFires?: number;
  isBlocked?: () => boolean;
  onIdle: (idleSeconds: number) => void;
  now?: () => number;
}

/**
 * Decides when a visitor has gone quiet. Pure logic with no DOM, so it can be tested.
 * Call activity() on input and tick() about once a second.
 */
export function createIdleWatcher({
  seconds,
  backoff = 2,
  maxFires = Infinity,
  isBlocked = () => false,
  onIdle,
  now = Date.now,
}: IdleOptions) {
  let threshold = seconds * 1000;
  let last = now();
  let fires = 0;

  return {
    activity() {
      last = now();
    },
    tick() {
      if (isBlocked()) {
        last = now(); // Watching a rewind or sitting in another tab is not idling
        return;
      }
      if (fires >= maxFires || now() - last < threshold) return;
      const idleSeconds = Math.round((now() - last) / 1000);
      fires += 1;
      last = now();
      onIdle(idleSeconds);
    },
    /** They brushed him off: wait longer next time. */
    snooze() {
      threshold *= backoff;
      last = now();
    },
    /** They chatted: go back to the normal rhythm. */
    welcome() {
      threshold = seconds * 1000;
      last = now();
    },
  };
}
