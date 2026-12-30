const params = new URLSearchParams(window.location.search);

export const CONFIG = {
  name: "Spool",
  /** Seconds of stillness before he webs the visitor up. Try ?idle=5 while developing. */
  idleSeconds: Number(params.get("idle")) || 28,
  /** Each time the visitor breaks free without talking, he waits this many times longer. */
  backoff: 2,
  /** Web-ups per page load, so he never becomes a nuisance (or a bill). */
  maxWebUps: 5,
};
