import type { ChapterId } from "../../shared/decision.ts";

export interface Beat {
  id: string;
  text: string;
}

export interface Chapter {
  id: ChapterId;
  index: number;
  tunerLabel: string;
  shortLabel: string;
  year: string;
  /** Difficult years are drawn in red. */
  tension: boolean;
  beats: Beat[];
}

export interface Story {
  owner: string;
  opening: {
    trackTitle: string;
    artistLine: string;
    lyrics: string[];
    photos: { id: string; src: string | null; label: string; index: string }[];
  };
  funFacts: string[];
  thisWeek: string;
  contact: { email: string; emailLabel: string };
  chapters: Chapter[];
}
