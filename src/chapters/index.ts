import type { ChapterId } from "../../shared/decision.ts";
import lockdown from "./2020.ts";
import setback from "./2024.ts";
import founding from "./2025.ts";
import now from "./2026.ts";
import carbon from "./carbon.ts";
import childhood from "./childhood.ts";
import college from "./college.ts";
import type { ChapterScene } from "./types.ts";
import yours from "./yours.ts";

/** Scene modules keyed by the chapter `id` used in content/story.ts. */
export const chapterScenes: Record<ChapterId, ChapterScene> = {
  childhood,
  2020: lockdown,
  college,
  2024: setback,
  carbon,
  2025: founding,
  2026: now,
  yours,
};
