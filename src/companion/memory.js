import { LIMITS } from "../../shared/decision.js";

/** What Spool remembers between visits. It lives in this browser only. */
const KEY = "tune-back:spool";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

function write(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing or storage full: he just forgets
  }
}

export function createMemory() {
  const data = { visits: 0, notes: [], asked: [], ...read() };
  data.visits += 1;
  write(data);

  return {
    get visits() { return data.visits; },
    get notes() { return data.notes; },
    get asked() { return data.asked; },
    note(fact) {
      if (!fact || data.notes.includes(fact)) return;
      data.notes = [...data.notes, fact].slice(-LIMITS.memories);
      write(data);
    },
    /** Tracks built-in questions already used, so the offline deck doesn't repeat. */
    markAsked(id) {
      data.asked = [...data.asked, id];
      write(data);
    },
    resetAsked() {
      data.asked = [];
      write(data);
    },
    forget() {
      data.notes = [];
      data.asked = [];
      write(data);
    },
  };
}
