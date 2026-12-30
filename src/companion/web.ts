/**
 * The web that wraps the screen: a canvas of springy strands.
 * Strands grow outwards from the middle, ripple when the pointer brushes them,
 * snap when it moves fast, and fall away when the visitor breaks free.
 */
import { clamp, prefersReducedMotion } from "../lib/motion.ts";

interface Node {
  /** Where it rests. */
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  pinned: boolean;
  dew: boolean;
}

interface Strand {
  a: number;
  b: number;
  ring: boolean;
  born: number;
  broken: boolean;
}

interface Web {
  cx: number;
  cy: number;
  nodes: Node[];
  strands: Strand[];
}

const SPOKES = 18;
const RINGS = 9;
const TEAR_TO_ESCAPE = 0.12;

/** Distance from (cx, cy) along angle a to the edge of a w x h box. */
export function rayToEdge(cx: number, cy: number, a: number, w: number, h: number) {
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const tx = dx > 0 ? (w - cx) / dx : dx < 0 ? -cx / dx : Infinity;
  const ty = dy > 0 ? (h - cy) / dy : dy < 0 ? -cy / dy : Infinity;
  return Math.min(tx, ty);
}

/** Lays out nodes and strands. `born` is when each strand starts to appear, in seconds. */
export function buildWeb(w: number, h: number, random: () => number = Math.random): Web {
  const cx = w / 2;
  const cy = h / 2;
  const nodes: Node[] = [];
  const strands: Strand[] = [];
  const at = (s: number, r: number) => ((s + SPOKES) % SPOKES) * (RINGS + 1) + r;

  for (let s = 0; s < SPOKES; s++) {
    const angle = ((s + (random() - 0.5) * 0.55) / SPOKES) * Math.PI * 2;
    const reach = rayToEdge(cx, cy, angle, w, h);
    for (let r = 0; r <= RINGS; r++) {
      const f = r === RINGS ? 1.02 : ((r + 0.4) / RINGS) ** 1.12 * (0.97 + random() * 0.06);
      const hx = cx + Math.cos(angle) * reach * f;
      const hy = cy + Math.sin(angle) * reach * f;
      nodes.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, ax: 0, ay: 0, pinned: r === RINGS, dew: r > 1 && r < RINGS && random() < 0.16 });
    }
  }
  for (let s = 0; s < SPOKES; s++) {
    for (let r = 0; r < RINGS; r++) {
      strands.push({ a: at(s, r), b: at(s, r + 1), ring: false, born: (s % 6) * 0.035 + (r / RINGS) * 0.26, broken: false });
      strands.push({ a: at(s, r), b: at(s + 1, r), ring: true, born: 0.42 + ((r + s / SPOKES) / RINGS) * 0.85, broken: false });
    }
  }
  return { cx, cy, nodes, strands };
}

export function createWeb({ onEscape, onPluck }: { onEscape: () => void; onPluck: (height: number) => void }) {
  const canvas = document.createElement("canvas");
  canvas.className = "spool-web";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

  let web: Web | null = null;
  let age = 0;
  let falling = false;
  let fallAge = 0;
  let raf = 0;
  let last = 0;
  let pointer: { x: number; y: number } | null = null;
  let lastPluck = 0;

  function size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function simulate(web: Web, dt: number) {
    for (const n of web.nodes) {
      n.ax = falling ? 0 : (n.hx - n.x) * 95;
      n.ay = falling ? 1500 : (n.hy - n.y) * 95;
    }
    // Strands pass tension along, which is what makes a pluck travel
    for (const s of web.strands) {
      if (s.broken) continue;
      const a = web.nodes[s.a];
      const b = web.nodes[s.b];
      const dx = b.x - b.hx - (a.x - a.hx);
      const dy = b.y - b.hy - (a.y - a.hy);
      a.ax += dx * 150;
      a.ay += dy * 150;
      b.ax -= dx * 150;
      b.ay -= dy * 150;
    }
    const damping = Math.exp(-(falling ? 0.6 : 5) * dt);
    for (const n of web.nodes) {
      if (n.pinned && !falling) continue;
      n.vx = (n.vx + n.ax * dt) * damping;
      n.vy = (n.vy + n.ay * dt) * damping;
      n.x += n.vx * dt;
      n.y += n.vy * dt;
    }
  }

  function draw(web: Web) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalAlpha = falling ? clamp(1 - fallAge / 0.85, 0, 1) : 1;
    ctx.lineCap = "round";
    for (const s of web.strands) {
      const p = clamp((age - s.born) / (s.ring ? 0.14 : 0.1), 0, 1);
      if (!p || s.broken) continue;
      const a = web.nodes[s.a];
      const b = web.nodes[s.b];
      const ex = a.x + (b.x - a.x) * p;
      const ey = a.y + (b.y - a.y) * p;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      if (s.ring) {
        // Ring strands sag towards the middle
        const mx = (a.x + ex) / 2;
        const my = (a.y + ey) / 2;
        ctx.quadraticCurveTo(mx + (web.cx - mx) * 0.07, my + (web.cy - my) * 0.07, ex, ey);
      } else {
        ctx.lineTo(ex, ey);
      }
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = s.ring ? 2.6 : 3.4;
      ctx.stroke();
      ctx.strokeStyle = s.ring ? "rgba(24,28,38,0.42)" : "rgba(24,28,38,0.6)";
      ctx.lineWidth = s.ring ? 0.9 : 1.25;
      ctx.stroke();
    }
    ctx.fillStyle = "#0047FF";
    for (const n of web.nodes) {
      if (!n.dew || age < 1.3) continue;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 2.3 * clamp((age - 1.3) / 0.3, 0, 1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(now: number) {
    if (!web) return;
    const dt = Math.min(0.02, (now - last) / 1000);
    last = now;
    age += dt;
    if (falling) fallAge += dt;
    simulate(web, dt);
    draw(web);
    if (falling && fallAge > 0.9) return clear();
    raf = requestAnimationFrame(frame);
  }

  function clear() {
    cancelAnimationFrame(raf);
    web = null;
    pointer = null;
    canvas.classList.remove("is-up");
  }

  function brush(web: Web, x: number, y: number, dx: number, dy: number) {
    const speed = Math.hypot(dx, dy);
    let snapped = false;
    let closest = Infinity;
    for (const n of web.nodes) {
      const dist = Math.hypot(n.x - x, n.y - y);
      closest = Math.min(closest, dist);
      if (dist > 90 || n.pinned) continue;
      const push = (1 - dist / 90) * 9;
      n.vx += clamp(dx, -40, 40) * push;
      n.vy += clamp(dy, -40, 40) * push;
    }
    if (speed > 46 && age > 1.5) {
      for (const s of web.strands) {
        if (s.broken) continue;
        const a = web.nodes[s.a];
        const b = web.nodes[s.b];
        if (Math.hypot((a.x + b.x) / 2 - x, (a.y + b.y) / 2 - y) < 34) {
          s.broken = true;
          snapped = true;
        }
      }
    }
    const now = performance.now();
    if (snapped || (closest < 26 && speed > 5 && now - lastPluck > 90)) {
      lastPluck = now;
      onPluck(1 - y / window.innerHeight);
    }
    if (snapped && !falling && web.strands.filter((s) => s.broken).length / web.strands.length > TEAR_TO_ESCAPE) onEscape();
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!web || falling || prefersReducedMotion()) return;
      if (pointer) brush(web, e.clientX, e.clientY, e.clientX - pointer.x, e.clientY - pointer.y);
      pointer = { x: e.clientX, y: e.clientY };
    },
    { passive: true },
  );

  window.addEventListener("resize", () => {
    if (!web || falling) return;
    size();
    web = buildWeb(window.innerWidth, window.innerHeight);
    age = 9;
    draw(web);
  });

  return {
    /** Weaves the web. Resolves once it has covered the screen. */
    weave(): Promise<void> {
      clear();
      size();
      web = buildWeb(window.innerWidth, window.innerHeight);
      falling = false;
      fallAge = 0;
      canvas.classList.add("is-up");
      if (prefersReducedMotion()) {
        age = 9;
        draw(web);
        return Promise.resolve();
      }
      age = 0;
      last = performance.now();
      raf = requestAnimationFrame(frame);
      return new Promise((resolve) => setTimeout(resolve, 900));
    },
    /** A reply loosens his grip: a few strands let go. */
    loosen(share = 0.05) {
      if (!web || prefersReducedMotion()) return;
      for (const s of web.strands) if (s.ring && Math.random() < share) s.broken = true;
      for (const n of web.nodes) if (!n.pinned) n.vy += 90 + Math.random() * 90;
    },
    release() {
      if (!web || falling) return;
      if (prefersReducedMotion()) return clear();
      falling = true;
      for (const s of web.strands) if (Math.random() < 0.45) s.broken = true;
      for (const n of web.nodes) {
        n.vx += (n.x - web.cx) * (0.5 + Math.random());
        n.vy += (n.y - web.cy) * 0.6 - Math.random() * 260;
      }
    },
  };
}
