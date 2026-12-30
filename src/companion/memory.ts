import { LIMITS } from "../../shared/decision.ts";

/** What Spool remembers between visits. It lives in this browser only. */
const KEY = "tune-back:spool";

interface Stored {
  visits: number;
  notes: string[];
  /** Ids of built-in questions already used. */
  asked: string[];
}

export type Memory = ReturnType<typeof createMemory>;

function read(): Partial<Stored> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function write(data: Stored) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing or storage full: he just forgets
  }
}

export function createMemory() {
  const data: Stored = { visits: 0, notes: [], asked: [], ...read() };
  data.visits += 1;
  write(data);

  return {
    get visits() {
      return data.visits;
    },
    get notes() {
      return data.notes;
    },
    get asked() {
      return data.asked;
    },
    note(fact: string) {
      if (!fact || data.notes.includes(fact)) return;
      data.notes = [...data.notes, fact].slice(-LIMITS.memories);
      write(data);
    },
    /** Tracks built-in questions already used, so the offline deck doesn't repeat. */
    markAsked(id: string) {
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
