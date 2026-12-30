import { clamp } from "../lib/motion.ts";

export interface Perch {
  x: number;
  y: number;
  side: "left" | "right";
  hang: boolean;
  flip: boolean;
  anchor: { x: number; y: number };
}

export type PerchName = "album-top" | "top-left" | "top-right" | "hang-top" | "left-knob" | "right-knob";

const rect = (sel: string) => {
  const r = document.querySelector(sel)?.getBoundingClientRect();
  return r && r.width > 0 ? r : null;
};

export const ROAM: PerchName[] = ["top-left", "top-right", "hang-top", "left-knob", "right-knob"];

/**
 * Where Spool can sit, in viewport pixels. `y` is his centre, `side` is which side
 * of him the speech bubble opens, `hang` means he stays on his thread and `flip` that he does it upside down.
 */
export function perch(name: PerchName): Perch {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const small = vw <= 900;
  const chassis = rect("#hifi-chassis") ?? { left: 40, top: 40, right: vw - 40, bottom: vh - 40 };
  const tuner = rect(".tuner-bar") ?? { bottom: chassis.top + 68 };
  const at = (x: number, y: number, side: Perch["side"], hang = false, flip = false): Perch => {
    const cx = clamp(x, 48, vw - 48);
    return { x: cx, y: clamp(y, tuner.bottom + 60, vh - 54), side, hang, flip, anchor: { x: cx, y: tuner.bottom + 2 } };
  };

  if (name === "album-top") {
    const album = rect("#album-cover-stage");
    if (album) return at(album.right - 40, album.top - (small ? 26 : 36), small ? "left" : "right");
  }
  if (small) {
    if (name === "left-knob" || name === "top-left") return at(chassis.left + 50, tuner.bottom + 70, "right", true);
    return at(chassis.right - 50, tuner.bottom + 70, "left", true);
  }
  const wing = rect(name === "left-knob" ? "#knob-era" : "#knob-beat");
  if (name === "left-knob" && wing) return at(wing.left + wing.width / 2, wing.top - 72, "right");
  if (name === "right-knob" && wing) return at(wing.left + wing.width / 2, wing.top - 72, "left");
  if (name === "top-left") return at(chassis.left + 122, tuner.bottom + 120, "right", true);
  if (name === "hang-top") return at(chassis.right - 122, tuner.bottom + 140, "left", true, true);
  return at(chassis.right - 122, tuner.bottom + 120, "left", true);
}
