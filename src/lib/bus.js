/**
 * Tiny event bus between the player and the companion, so neither imports the other.
 * Events: "opening" | "rewind" | "rewind-end" | "era" (chapter) | "beat" ({ chapter, beatIdx })
 */
const target = new EventTarget();

export const emit = (name, detail) => target.dispatchEvent(new CustomEvent(name, { detail }));
export const on = (name, fn) => target.addEventListener(name, (e) => fn(e.detail));
