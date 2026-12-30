/**
 * Spool: a small spider made of hi-fi parts, in the player's own black, blue and red.
 * His eyes are tape reels (they spin while he thinks), his mouth is a level meter,
 * and his legs are solved every frame, so they react to however he is moved.
 */
import type { Mood } from "../../shared/decision.ts";
import { find, type Timer } from "../lib/dom.ts";
import { clamp, prefersReducedMotion } from "../lib/motion.ts";

const NS = "http://www.w3.org/2000/svg";
export const VIEW = { w: 140, h: 130 };
const CENTRE = { x: 70, y: 62 };
type Pair = [number, number];

interface Pose {
  feet: Pair[];
  drop?: number;
  grip?: number;
}

export type PoseName = "stand" | "crouch" | "land" | "reach" | "dangle" | "cling" | "tuck" | "invert";
export type LegGesture = "wave" | "ponder";

const HIPS: Pair[] = [
  [-20, 4],
  [-23, 11],
  [-17, 18],
  [20, 4],
  [23, 11],
  [17, 18],
];
const UPPER = 25;
const LOWER = 31;

const INK = "#0A0A0A";
const BLUE = "#0047FF";
const RED = "#E10600";

// Foot targets relative to the body centre, in HIPS order: three left legs, then three right.
// `drop` lowers the body; `grip` is the leg holding the thread (otherwise it ties to his headband).
const POSES: Record<PoseName, Pose> = {
  stand: {
    feet: [
      [-46, 35],
      [-36, 41],
      [-22, 43],
      [46, 35],
      [36, 41],
      [22, 43],
    ],
  },
  crouch: {
    feet: [
      [-54, 35],
      [-43, 41],
      [-27, 43],
      [54, 35],
      [43, 41],
      [27, 43],
    ],
    drop: 9,
  },
  land: {
    feet: [
      [-55, 38],
      [-42, 42],
      [-8, 44],
      [47, -30],
      [50, 41],
      [28, 44],
    ],
    drop: 13,
  },
  reach: {
    feet: [
      [-44, 20],
      [-44, 34],
      [-25, 43],
      [14, -48],
      [44, 34],
      [25, 43],
    ],
    grip: 3,
  },
  dangle: {
    feet: [
      [-34, 22],
      [-27, 38],
      [-13, 46],
      [34, 22],
      [27, 38],
      [13, 46],
    ],
  },
  cling: {
    feet: [
      [-32, -26],
      [-30, 14],
      [-18, 38],
      [8, -50],
      [30, 10],
      [18, 38],
    ],
    grip: 3,
  },
  tuck: {
    feet: [
      [-27, 20],
      [-21, 28],
      [-9, 30],
      [27, 20],
      [21, 28],
      [9, 30],
    ],
  },
  invert: {
    feet: [
      [-42, -22],
      [-47, 6],
      [-2, 47],
      [42, -22],
      [47, 6],
      [4, 44],
    ],
    grip: 2,
  },
};
// Gestures borrow the front right leg and leave the rest of the pose alone
const GESTURES: Record<LegGesture, Pair> = { wave: [49, -27], ponder: [9, 27] };

// Eyelids per mood, left then right: [how far closed 0..1, tilt in degrees]
const MOODS: Record<Mood | "focus", [Pair, Pair]> = {
  curious: [
    [0, 0],
    [0.24, -6],
  ],
  playful: [
    [0.1, 8],
    [0.42, -4],
  ],
  deep: [
    [0.34, 0],
    [0.34, 0],
  ],
  warm: [
    [0.16, -14],
    [0.16, 14],
  ],
  smug: [
    [0.42, 12],
    [0.42, -12],
  ],
  focus: [
    [0.36, 18],
    [0.36, -18],
  ],
};

const HEADBAND = "M44 48C44 27 96 27 96 48";
const cup = (x: number) => `<rect x="${x}" y="49" width="9" height="19" rx="4.500" fill="${BLUE}" stroke="${INK}" stroke-width="1.500"/>`;
const reel = (side: "l" | "r", x: number) => `
  <g transform="translate(${x} 58)">
    <circle r="11.500" fill="#fff"/>
    <g clip-path="url(#spool-lens)">
      <g id="spool-reel-${side}">
        <circle r="8.200" fill="#1B1E24"/>
        <path d="M0-7V-3.400M6.100 3.500 3 1.700M-6.100 3.500-3 1.700" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>
      </g>
      <g class="spool-pupil"><circle r="3.300" fill="${BLUE}"/><circle cx="-1" cy="-1.100" r="1" fill="#fff"/></g>
      <rect id="spool-lid-${side}" x="-18" y="-36" width="36" height="24" fill="#23262E"/>
    </g>
    <circle r="11.500" stroke="${INK}" stroke-width="1.600"/>
  </g>`;

const SVG = `
<svg class="spool-svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="spool-shell" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#3A3E48"/><stop offset=".55" stop-color="#1D2027"/><stop offset="1" stop-color="#0E1014"/>
    </linearGradient>
    <clipPath id="spool-lens"><circle r="11.500"/></clipPath>
  </defs>
  <ellipse id="spool-shadow" cx="70" cy="107" rx="40" ry="4" fill="${INK}"/>
  <g id="spool-border" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">
    <g id="spool-border-legs"></g>
    <g class="spool-body" stroke-width="7"><path d="${HEADBAND}" stroke-width="11.500"/><rect x="38" y="38" width="64" height="48" rx="21" fill="#fff"/><rect x="33.500" y="49" width="73" height="19" rx="4.500" fill="#fff"/></g>
  </g>
  <g id="spool-legs"></g>
  <g class="spool-body">
    <path d="${HEADBAND}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <path d="${HEADBAND}" stroke="${RED}" stroke-width="4.300" stroke-linecap="round"/>
    <rect x="38" y="38" width="64" height="48" rx="21" fill="url(#spool-shell)" stroke="${INK}" stroke-width="1.600"/>
    <path d="M52 43Q70 38.500 88 43" stroke="#fff" stroke-opacity=".3" stroke-width="2.200" stroke-linecap="round"/>
    ${cup(33.5)}${cup(97.5)}
    ${reel("l", 57)}${reel("r", 83)}
    <g id="spool-mouth">${[58, 63, 68, 73, 78].map((x) => `<rect x="${x}" width="3.400" rx="1.200" fill="${RED}"/>`).join("")}</g>
  </g>
</svg>`;

/** Two-bone leg from hip to foot, with the knee bent up and outwards. */
export function solveLeg(hx: number, hy: number, fx: number, fy: number, side: number) {
  const dx = fx - hx;
  const dy = fy - hy;
  const raw = Math.hypot(dx, dy) || 0.001;
  const d = clamp(raw, 8, UPPER + LOWER - 0.5);
  const ux = dx / raw;
  const uy = dy / raw;
  const along = (UPPER ** 2 - LOWER ** 2 + d ** 2) / (2 * d);
  const off = Math.sqrt(Math.max(0, UPPER ** 2 - along ** 2));
  return { kx: hx + ux * along + uy * off * side, ky: hy + uy * along - ux * off * side, fx: hx + ux * d, fy: hy + uy * d };
}

const group = (html: string, parent: Element) => {
  const g = document.createElementNS(NS, "g");
  g.innerHTML = html;
  parent.append(g);
  return g;
};

export function createCharacter(mount: HTMLElement) {
  mount.innerHTML = SVG;
  const $ = (sel: string) => find<SVGElement>(mount, sel);
  const bodies = mount.querySelectorAll(".spool-body");
  const shadow = $("#spool-shadow");
  const reels = [$("#spool-reel-l"), $("#spool-reel-r")];
  const lids = [$("#spool-lid-l"), $("#spool-lid-r")].map((el) => ({ el, closed: 0, tilt: 0 }));
  const pupils = [...mount.querySelectorAll(".spool-pupil")];
  const bars = [...mount.querySelectorAll("#spool-mouth rect")];

  const legs = HIPS.map((hip, i) => {
    const border = group('<path stroke-width="11"/><circle r="4.200" fill="#fff" stroke-width="6"/>', $("#spool-border-legs"));
    const front = group(
      `<path stroke="${INK}" stroke-width="5.200" stroke-linecap="round" stroke-linejoin="round"/>
       <path stroke="${BLUE}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>
       <circle r="3.900" fill="${RED}" stroke="${INK}" stroke-width="1.300"/>`,
      $("#spool-legs"),
    );
    const [x, y] = POSES.dangle.feet[i];
    return {
      hip,
      side: i < 3 ? -1 : 1,
      x,
      y,
      vx: 0,
      vy: 0,
      fx: CENTRE.x + x,
      fy: CENTRE.y + y,
      paths: [...border.querySelectorAll("path"), ...front.querySelectorAll("path")],
      feet: [find(border, "circle"), find(front, "circle")],
    };
  });

  const state = {
    pose: "dangle" as PoseName,
    airborne: true,
    gesture: null as LegGesture | null,
    mood: "curious" as Mood,
    thinking: false,
    talking: false,
    spin: 0,
    blink: 0,
    nextBlink: 2,
    drop: 0,
    bob: 0,
    squash: 0,
    squashV: 0,
    lookX: 0,
    lookY: 0,
  };
  let gestureTimer: Timer;

  function setPose(pose: PoseName, { airborne = false } = {}) {
    clearTimeout(gestureTimer);
    state.gesture = null;
    state.pose = pose;
    state.airborne = airborne;
  }

  /** `angle` is how far the whole figure is turned, in degrees. */
  function step(dt: number, time: number, velocity: { x: number; y: number }, angle = 0) {
    const still = prefersReducedMotion();
    const pose = POSES[state.pose];
    const cos = Math.cos((angle * Math.PI) / 180);
    const sin = Math.sin((angle * Math.PI) / 180);
    // Movement as he feels it, in his own turned frame
    const wind = { x: velocity.x * cos + velocity.y * sin, y: -velocity.x * sin + velocity.y * cos };

    state.squashV += (-state.squash * 210 - state.squashV * 15) * dt;
    state.squash += state.squashV * dt;
    state.drop += ((pose.drop ?? 0) - state.drop) * (still ? 1 : Math.min(1, dt * 22));
    const breathe = still || state.airborne ? 0 : Math.sin(time * 2.1) * 1.3;
    const bob = state.drop + breathe + state.squash * 26;
    state.bob = bob;

    legs.forEach((leg, i) => {
      let [tx, ty] = pose.feet[i];
      const gesture = i === 3 ? state.gesture : null;
      if (gesture) [tx, ty] = GESTURES[gesture];
      if (still) {
        leg.x = tx;
        leg.y = ty;
      } else {
        if (state.airborne && pose.grip !== i && !gesture) {
          // Legs trail behind the direction of travel and paddle a little
          tx -= clamp(wind.x * 0.022, -20, 20);
          ty += Math.sin(time * 3 + i * 1.3) * 1.6 - clamp(wind.y * 0.018, -14, 14);
        }
        if (gesture) {
          if (gesture === "wave") tx += Math.sin(time * 13) * 8;
          else ty += Math.sin(time * 5) * 1.6;
        }
        if (state.thinking && !state.airborne && i === 0) ty -= Math.max(0, Math.sin(time * 11)) * 4;
        const stiffness = 190 + i * 14; // Slightly different legs never move in lockstep
        leg.vx += ((tx - leg.x) * stiffness - leg.vx * 17) * dt;
        leg.vy += ((ty - leg.y) * stiffness - leg.vy * 17) * dt;
        leg.x += leg.vx * dt;
        leg.y += leg.vy * dt;
      }
      const hx = CENTRE.x + leg.hip[0];
      const hy = CENTRE.y + leg.hip[1] + bob;
      const j = solveLeg(hx, hy, CENTRE.x + leg.x, CENTRE.y + leg.y, leg.side);
      leg.fx = j.fx;
      leg.fy = j.fy;
      const d = `M${hx} ${hy.toFixed(1)}L${j.kx.toFixed(1)} ${j.ky.toFixed(1)}L${j.fx.toFixed(1)} ${j.fy.toFixed(1)}`;
      leg.paths.forEach((p) => p.setAttribute("d", d));
      leg.feet.forEach((c) => {
        c.setAttribute("cx", j.fx.toFixed(1));
        c.setAttribute("cy", j.fy.toFixed(1));
      });
    });

    const transform = `translate(${CENTRE.x} ${(CENTRE.y + bob).toFixed(2)}) scale(${(1 + state.squash * 0.5).toFixed(3)} ${(1 - state.squash * 0.6).toFixed(3)}) translate(${-CENTRE.x} ${-CENTRE.y})`;
    bodies.forEach((b) => b.setAttribute("transform", transform));
    shadow.style.opacity = state.airborne ? "0" : "0.12";

    // Reels: a slow drift normally, a proper rewind while thinking
    state.spin += dt * (still ? 0 : state.thinking ? 620 : state.talking ? 150 : 18);
    reels.forEach((r, i) => r.setAttribute("transform", `rotate(${(state.spin * (i ? 1 : -1)).toFixed(1)})`));
    const lookX = clamp(state.lookX * cos + state.lookY * sin, -1, 1) * 3;
    const lookY = clamp(-state.lookX * sin + state.lookY * cos, -1, 1) * 3;
    pupils.forEach((p) => p.setAttribute("transform", `translate(${lookX.toFixed(2)} ${lookY.toFixed(2)})`));

    state.nextBlink -= dt;
    if (state.nextBlink < 0 && !still) {
      state.blink = 0.15;
      state.nextBlink = 2.4 + Math.random() * 3.2;
    }
    state.blink = Math.max(0, state.blink - dt);
    const focused = state.pose === "land" || (state.airborne && Math.hypot(velocity.x, velocity.y) > 260);
    const mood = MOODS[focused ? "focus" : state.mood];
    lids.forEach((lid, i) => {
      const ease = still ? 1 : Math.min(1, dt * 14);
      lid.closed += (mood[i][0] - lid.closed) * ease;
      lid.tilt += (mood[i][1] - lid.tilt) * ease;
      const closed = state.blink ? 1 : lid.closed;
      lid.el.setAttribute("transform", `rotate(${lid.tilt.toFixed(1)}) translate(0 ${(closed * 24).toFixed(1)})`);
    });

    bars.forEach((bar, i) => {
      const h =
        state.talking && !still
          ? 2 + Math.abs(Math.sin(time * 17 + i * 1.9) * Math.sin(time * 6.3 + i)) * 7
          : 2 + (2 - Math.abs(i - 2)) * 0.7;
      bar.setAttribute("height", h.toFixed(1));
      bar.setAttribute("y", (78 - h / 2).toFixed(1));
    });
  }

  return {
    step,
    setPose,
    /** Waves or ponders for a moment without disturbing the rest of the pose. */
    flash(gesture: LegGesture, ms = 1500) {
      clearTimeout(gestureTimer);
      state.gesture = gesture;
      gestureTimer = setTimeout(() => {
        state.gesture = null;
      }, ms);
    },
    squash(amount = 0.3) {
      if (!prefersReducedMotion()) state.squash = amount;
    },
    look(x: number, y: number) {
      state.lookX = clamp(x, -1, 1);
      state.lookY = clamp(y, -1, 1);
    },
    /** Where the thread meets him, in viewBox units. */
    grip() {
      const { grip } = POSES[state.pose];
      return grip === undefined ? { x: CENTRE.x, y: 31 + state.bob } : { x: legs[grip].fx, y: legs[grip].fy };
    },
    setMood(mood: Mood) {
      state.mood = mood;
    },
    setThinking(on: boolean) {
      state.thinking = on;
    },
    setTalking(on: boolean) {
      state.talking = on;
    },
  };
}
