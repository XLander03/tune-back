/**
 * Spool: a small spider made of hi-fi parts.
 * His eyes are tape reels (they spin while he thinks), his mouth is a level meter,
 * and his legs are solved every frame, so they react to however he is moved.
 */
import { clamp, prefersReducedMotion } from "../lib/motion.js";

const HIPS = [[-20, 4], [-23, 11], [-17, 18], [20, 4], [23, 11], [17, 18]];
const CENTRE = { x: 70, y: 62 };
const UPPER = 25;
const LOWER = 31;

// Foot targets relative to the body centre, in HIPS order
const POSES = {
  stand: [[-46, 35], [-36, 41], [-22, 43], [46, 35], [36, 41], [22, 43]],
  crouch: [[-54, 25], [-43, 31], [-27, 33], [54, 25], [43, 31], [27, 33]],
  reach: [[-13, -50], [-44, 26], [-25, 38], [13, -50], [44, 26], [25, 38]],
  dangle: [[-34, 22], [-27, 38], [-13, 46], [34, 22], [27, 38], [13, 46]],
  cling: [[-6, -48], [-30, 4], [-18, 38], [6, -50], [30, 4], [18, 38]],
  ponder: [[-46, 35], [-36, 41], [-22, 43], [9, 25], [36, 41], [22, 43]],
  wave: [[-46, 35], [-36, 41], [-22, 43], [49, -27], [36, 41], [22, 43]],
};

const reel = (id, x) => `
  <g transform="translate(${x} 58)">
    <circle r="11.5" fill="#FBF7EC" stroke="#17191E" stroke-width="1.6"/>
    <g id="${id}">
      <circle r="8.2" fill="#22262E"/>
      <path d="M0-7V-3.4M6.1 3.5 3 1.7M-6.1 3.5-3 1.7" stroke="#FBF7EC" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <circle class="spool-pupil" r="3.1" fill="#12B5A6"/>
    <circle class="spool-pupil" cx="-1" cy="-1.1" r="1" fill="#fff"/>
  </g>`;

const SVG = `
<svg class="spool-svg" viewBox="0 0 140 130" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="spool-shell" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#4A505C"/><stop offset=".55" stop-color="#2B2F38"/><stop offset="1" stop-color="#1B1E24"/>
    </linearGradient>
  </defs>
  <ellipse id="spool-shadow" cx="70" cy="107" rx="40" ry="4" fill="#0A0A0A" opacity=".12"/>
  <g id="spool-legs"></g>
  <g id="spool-body">
    <path d="M44 48C44 27 96 27 96 48" stroke="#FFB020" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="38" y="38" width="64" height="48" rx="21" fill="url(#spool-shell)" stroke="#17191E" stroke-width="1.6"/>
    <path d="M52 43Q70 38.500 88 43" stroke="#fff" stroke-opacity=".28" stroke-width="2.200" stroke-linecap="round"/>
    <rect x="33.500" y="49" width="9" height="19" rx="4.500" fill="#FFB020" stroke="#17191E" stroke-width="1.500"/>
    <rect x="97.500" y="49" width="9" height="19" rx="4.500" fill="#FFB020" stroke="#17191E" stroke-width="1.500"/>
    <g id="spool-eyes">${reel("spool-reel-l", 57)}${reel("spool-reel-r", 83)}</g>
    <g id="spool-mouth">${[58, 63, 68, 73, 78].map((x) => `<rect x="${x}" y="76" width="3.400" height="2" rx="1.200" fill="#12B5A6"/>`).join("")}</g>
  </g>
</svg>`;

/** Two-bone leg from hip to foot, with the knee bent up and outwards. */
export function solveLeg(hx, hy, fx, fy, side) {
  const dx = fx - hx;
  const dy = fy - hy;
  const raw = Math.hypot(dx, dy) || 0.001;
  const d = clamp(raw, 8, UPPER + LOWER - 0.5);
  const ux = dx / raw;
  const uy = dy / raw;
  const along = (UPPER ** 2 - LOWER ** 2 + d ** 2) / (2 * d);
  const off = Math.sqrt(Math.max(0, UPPER ** 2 - along ** 2));
  return {
    kx: hx + ux * along + uy * off * side,
    ky: hy + uy * along - ux * off * side,
    fx: hx + ux * d,
    fy: hy + uy * d,
  };
}

export function createCharacter(mount) {
  mount.innerHTML = SVG;
  const $ = (sel) => mount.querySelector(sel);
  const body = $("#spool-body");
  const shadow = $("#spool-shadow");
  const eyes = $("#spool-eyes");
  const reels = [$("#spool-reel-l"), $("#spool-reel-r")];
  const bars = [...mount.querySelectorAll("#spool-mouth rect")];
  const pupils = [...mount.querySelectorAll(".spool-pupil")];

  const legs = HIPS.map((hip, i) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    el.innerHTML = `
      <path stroke="#17191E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path stroke="#5B6270" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle r="3.300" fill="#FFB020" stroke="#17191E" stroke-width="1.300"/>`;
    $("#spool-legs").append(el);
    const [x, y] = POSES.dangle[i];
    return { hip, side: i < 3 ? -1 : 1, x, y, vx: 0, vy: 0, paths: el.querySelectorAll("path"), foot: el.querySelector("circle") };
  });

  const state = { pose: "dangle", airborne: true, thinking: false, talking: false, spin: 0, blink: 0, nextBlink: 2, squash: 0, squashV: 0, lookX: 0, lookY: 0 };
  let poseTimer = null;

  function setPose(pose, { airborne = false } = {}) {
    clearTimeout(poseTimer);
    state.pose = pose;
    state.airborne = airborne;
  }

  function step(dt, time, velocity) {
    const still = prefersReducedMotion();
    const targets = POSES[state.pose];
    const breathe = still ? 0 : Math.sin(time * 2.1) * 1.3;

    state.squashV += (-state.squash * 210 - state.squashV * 15) * dt;
    state.squash += state.squashV * dt;
    const bob = (state.airborne ? 0 : breathe) + state.squash * 26;

    legs.forEach((leg, i) => {
      let [tx, ty] = targets[i];
      if (state.airborne) {
        // Legs trail behind the direction of travel and paddle a little
        tx -= clamp(velocity.x * 0.022, -20, 20);
        ty -= clamp(velocity.y * 0.018, -14, 14);
        if (!still) ty += Math.sin(time * 3 + i * 1.3) * 1.6;
      }
      if (!still) {
        if (state.pose === "wave" && i === 3) tx += Math.sin(time * 13) * 8;
        if (state.pose === "ponder" && i === 3) ty += Math.sin(time * 5) * 1.6;
        if (state.thinking && !state.airborne && i === 0) ty -= Math.max(0, Math.sin(time * 11)) * 4;
      }
      if (still) {
        leg.x = tx;
        leg.y = ty;
      } else {
        const stiffness = 190 + i * 14; // Slightly different legs never move in lockstep
        leg.vx += ((tx - leg.x) * stiffness - leg.vx * 17) * dt;
        leg.vy += ((ty - leg.y) * stiffness - leg.vy * 17) * dt;
        leg.x += leg.vx * dt;
        leg.y += leg.vy * dt;
      }
      const j = solveLeg(CENTRE.x + leg.hip[0], CENTRE.y + leg.hip[1] + bob, CENTRE.x + leg.x, CENTRE.y + leg.y, leg.side);
      const d = `M${CENTRE.x + leg.hip[0]} ${(CENTRE.y + leg.hip[1] + bob).toFixed(1)}L${j.kx.toFixed(1)} ${j.ky.toFixed(1)}L${j.fx.toFixed(1)} ${j.fy.toFixed(1)}`;
      leg.paths.forEach((p) => p.setAttribute("d", d));
      leg.foot.setAttribute("cx", j.fx.toFixed(1));
      leg.foot.setAttribute("cy", j.fy.toFixed(1));
    });

    const sx = 1 + state.squash * 0.5;
    const sy = 1 - state.squash * 0.6;
    body.setAttribute("transform", `translate(${CENTRE.x} ${(CENTRE.y + bob).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-CENTRE.x} ${-CENTRE.y})`);
    shadow.style.opacity = state.airborne ? 0 : 0.12;

    // Reels: a slow drift normally, a proper rewind while thinking
    state.spin += dt * (still ? 0 : state.thinking ? 620 : state.talking ? 150 : 18);
    reels.forEach((r, i) => r.setAttribute("transform", `rotate(${(state.spin * (i ? 1 : -1)).toFixed(1)})`));
    pupils.forEach((p) => p.setAttribute("transform", `translate(${(state.lookX * 3).toFixed(2)} ${(state.lookY * 3).toFixed(2)})`));

    state.nextBlink -= dt;
    if (state.nextBlink < 0 && !still) {
      state.blink = 0.16;
      state.nextBlink = 2.4 + Math.random() * 3.2;
    }
    state.blink = Math.max(0, state.blink - dt);
    const lid = state.blink ? Math.max(0.1, Math.abs(state.blink - 0.08) / 0.08) : 1;
    eyes.setAttribute("transform", `translate(0 58) scale(1 ${lid.toFixed(2)}) translate(0 -58)`);

    bars.forEach((bar, i) => {
      const h = state.talking && !still ? 2 + Math.abs(Math.sin(time * 17 + i * 1.9) * Math.sin(time * 6.3 + i)) * 7 : 2 + (2 - Math.abs(i - 2)) * 0.7;
      bar.setAttribute("height", h.toFixed(1));
      bar.setAttribute("y", (78 - h / 2).toFixed(1));
    });
  }

  return {
    step,
    setPose,
    /** Strikes a pose for a moment, then goes back to standing or dangling. */
    flash(pose, ms = 1500) {
      const { airborne } = state;
      setPose(pose, { airborne });
      poseTimer = setTimeout(() => setPose(airborne ? "dangle" : "stand", { airborne }), ms);
    },
    squash(amount = 0.3) {
      if (!prefersReducedMotion()) state.squash = amount;
    },
    look(x, y) {
      state.lookX = clamp(x, -1, 1);
      state.lookY = clamp(y, -1, 1);
    },
    setThinking(on) { state.thinking = on; },
    setTalking(on) { state.talking = on; },
  };
}
