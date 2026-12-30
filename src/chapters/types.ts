import type { Chapter } from "../content/types.ts";
import type { setStoryCaption } from "../player/caption.ts";

export interface SceneHelpers {
  setStoryCaption: typeof setStoryCaption;
  advance: () => void;
}

export interface ChapterScene {
  /** Draws the scene once, at start-up. */
  mount(sceneEl: HTMLElement, chapter: Chapter): void;
  /** Adds the scene's entrance to the master timeline at position `t`. */
  buildTimeline(tl: gsap.core.Timeline, sceneEl: HTMLElement, t: number): void;
  /** Plays when a story beat becomes active. */
  onBeat(beatIdx: number, sceneEl: HTMLElement, chapter: Chapter, helpers: SceneHelpers): void;
}
