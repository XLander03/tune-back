/** Moves Spool around the page: thread, pendulum swings, drops, hanging and landing. */
import { gsap } from "gsap";
import { find } from "../lib/dom.ts";
import { lerp, prefersReducedMotion } from "../lib/motion.ts";
import { createCharacter, VIEW } from "./character.ts";
import { type Perch, type PerchName, perch } from "./perches.ts";

interface Point {
  x: number;
  y: number;
}

/** Anywhere he can end up: a perch, or a spot above the chat card. */
type Destination = Point & Partial<Pick<Perch, "hang" | "flip" | "anchor">>;

export function createActor() {
  const threadSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  threadSvg.setAttribute("class", "spool-thread");
  threadSvg.setAttribute("aria-hidden", "true");
  threadSvg.innerHTML = '<path/><circle r="2.6"/>';
  const line = find<SVGPathElement>(threadSvg, "path");
  const knot = find<SVGCircleElement>(threadSvg, "circle");

  const el = document.createElement("div");
  el.className = "spool-actor";
  el.innerHTML = '<button type="button" class="spool-rig" aria-label="Spool, the resident web-slinger. Click to talk."></button>';
  document.body.append(threadSvg, el);
  const rig = find<HTMLButtonElement>(el, ".spool-rig");
  const character = createCharacter(rig);

  const pos = { x: -80, y: -80, tilt: 0, flip: 0 }; // flip: 180 is upside down
  const thread = { on: false, x: 0, y: 0, slack: 0 };
  let place: (() => Destination) | null = null; // How to recompute the resting spot on resize
  let hanging = false;
  let motion: gsap.core.Animation | null = null;
  let swayFrom = 0;

  // ---- Frame loop -------------------------------------------------------
  let last = performance.now();
  const prev = { x: pos.x, y: pos.y };
  const velocity = { x: 0, y: 0 };

  function frame(now: number) {
    const dt = Math.min(0.033, (now - last) / 1000) || 0.016;
    last = now;
    const time = now / 1000;

    let { x, y, tilt } = pos;
    if (hanging && !motion && !prefersReducedMotion()) {
      // A damped sway that never quite settles
      const swing = Math.sin((time - swayFrom) * 1.7) * (0.05 + 0.16 * Math.exp(-(time - swayFrom) * 0.7));
      const length = y - thread.y;
      x = thread.x + Math.sin(swing) * length;
      y = thread.y + Math.cos(swing) * length;
      tilt = (-swing * 180) / Math.PI;
    }

    velocity.x = lerp(velocity.x, (x - prev.x) / dt, 0.3);
    velocity.y = lerp(velocity.y, (y - prev.y) / dt, 0.3);
    prev.x = x;
    prev.y = y;

    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    const angle = tilt + pos.flip;
    rig.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    character.step(dt, time, velocity, angle);

    threadSvg.style.opacity = thread.on ? "1" : "0";
    if (thread.on) {
      // The thread always ends exactly at whichever hand or foot is holding it
      const grip = character.grip();
      const scale = rig.offsetWidth / VIEW.w;
      const gx = grip.x * scale + rig.offsetLeft;
      const gy = grip.y * scale + rig.offsetTop;
      const rad = (angle * Math.PI) / 180;
      const hx = x + gx * Math.cos(rad) - gy * Math.sin(rad);
      const hy = y + gx * Math.sin(rad) + gy * Math.cos(rad);
      const ax = hanging && !motion ? thread.x + gx * Math.cos((pos.flip * Math.PI) / 180) : thread.x;
      line.setAttribute(
        "d",
        `M${ax.toFixed(1)} ${thread.y}Q${(ax + hx) / 2 + thread.slack} ${(thread.y + hy) / 2} ${hx.toFixed(1)} ${hy.toFixed(1)}`,
      );
      knot.setAttribute("cx", ax.toFixed(1));
      knot.setAttribute("cy", String(thread.y));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener(
    "pointermove",
    (e) => {
      character.look((e.clientX - pos.x) / 260, (e.clientY - pos.y) / 260);
    },
    { passive: true },
  );

  // ---- Moves ------------------------------------------------------------
  function settle(dest: Destination) {
    motion = null;
    pos.x = dest.x;
    pos.y = dest.y;
    pos.tilt = 0;
    pos.flip = dest.flip ? 180 : 0;
    hanging = !!dest.hang;
    thread.on = hanging;
    thread.slack = 0;
    if (hanging) Object.assign(thread, dest.anchor);
    swayFrom = performance.now() / 1000;
    character.setPose(dest.flip ? "invert" : hanging ? "dangle" : "stand", { airborne: hanging });
  }

  /** Low crouch with a ring of dust, then up. */
  function heroLanding() {
    character.setPose("land");
    character.squash(0.3);
    const ring = document.createElement("span");
    ring.className = "spool-impact";
    el.append(ring);
    ring.addEventListener("animationend", () => ring.remove());
    setTimeout(() => {
      if (!motion && !hanging) character.setPose("stand");
    }, 520);
  }

  function begin(getDest: () => Destination) {
    motion?.kill();
    motion = null;
    hanging = false;
    place = getDest;
    return getDest();
  }

  /** Swings on a real arc: his angle and distance from the anchor are what gets animated. */
  function swingTo(name: PerchName): Promise<boolean> {
    const dest = begin(() => perch(name));
    if (prefersReducedMotion()) {
      settle(dest);
      return Promise.resolve(true);
    }
    const dir = dest.x >= pos.x ? 1 : -1;
    const anchor = { x: (pos.x + dest.x) / 2 + dir * 18, y: Math.min(perch("top-right").anchor.y, Math.min(pos.y, dest.y) - 90) };
    const from = { a: Math.atan2(pos.x - anchor.x, pos.y - anchor.y), r: Math.hypot(pos.x - anchor.x, pos.y - anchor.y) };
    const to = { a: Math.atan2(dest.x - anchor.x, dest.y - anchor.y), r: Math.hypot(dest.x - anchor.x, dest.y - anchor.y) };
    const swing = { t: 0 };
    const start = { ...pos };
    // Come upright first, then somersault off the end of the swing
    const spin = dest.flip ? 180 * dir : Math.abs(dest.x - pos.x) > 260 ? 360 * dir : 0;
    // Longer crossings take longer, as a longer pendulum would
    const duration = 0.6 + Math.min(0.55, Math.abs(dest.x - pos.x) / 2200);

    return new Promise<boolean>((resolve) => {
      const tl = gsap.timeline({ onComplete: () => finish(true), onInterrupt: () => resolve(false) });
      motion = tl;
      const finish = (ok: boolean) => {
        settle(dest);
        if (dest.hang) character.squash(0.12);
        else heroLanding();
        resolve(ok);
      };

      let tucked = false;
      tl.call(() => {
        character.setPose("crouch");
        character.squash(0.22);
      })
        .to(pos, { flip: 0, duration: 0.26, ease: "power2.inOut" }, 0)
        // Fire the thread
        .call(
          () => {
            character.setPose("reach");
            thread.on = true;
            thread.slack = 26 * dir;
            Object.assign(thread, { x: start.x, y: start.y - 20 });
          },
          undefined,
          0.16,
        )
        .to(thread, { x: anchor.x, y: anchor.y, slack: 0, duration: 0.14, ease: "power3.out" }, 0.16)
        // Swing
        .call(() => character.setPose("cling", { airborne: true }), undefined, 0.3)
        .to(
          swing,
          {
            t: 1,
            duration,
            ease: "sine.inOut",
            onUpdate: () => {
              const a = lerp(from.a, to.a, swing.t);
              const r = lerp(from.r, to.r, swing.t) + Math.sin(swing.t * Math.PI) * 26;
              pos.x = anchor.x + Math.sin(a) * r;
              pos.y = anchor.y + Math.cos(a) * r;
              // Upright at both ends, lying along the thread in between
              pos.tilt = ((-a * 180) / Math.PI) * Math.sin(swing.t * Math.PI);
              const u = Math.max(0, (swing.t - 0.62) / 0.38);
              if (!u || !spin) {
                if (u > 0.7 && !dest.hang) thread.on = false;
                return;
              }
              if (!tucked) {
                tucked = true;
                thread.on = false; // Let go, tuck and turn
                character.setPose("tuck", { airborne: true });
              }
              pos.flip = spin * u * u * (3 - 2 * u);
              pos.y -= Math.sin(u * Math.PI) * 34;
            },
          },
          0.3,
        );
    });
  }

  /** Lowers him on a thread from above the viewport to a point. */
  function dropTo(getPoint: () => Point): Promise<boolean> {
    const withThread = (): Destination => {
      const p = getPoint();
      return { ...p, hang: true, flip: true, anchor: { x: p.x, y: -10 } };
    };
    const dest = begin(withThread);
    if (prefersReducedMotion()) {
      settle(dest);
      return Promise.resolve(true);
    }
    Object.assign(pos, { x: dest.x, y: -90, tilt: 0, flip: 180 });
    Object.assign(thread, { on: true, x: dest.x, y: -10, slack: 0 });
    character.setPose("invert", { airborne: true });
    return new Promise((resolve) => {
      motion = gsap.to(pos, {
        y: dest.y,
        duration: 1.05,
        ease: "elastic.out(1, 0.62)",
        onComplete: () => {
          settle(dest);
          resolve(true);
        },
        onInterrupt: () => resolve(false),
      });
    });
  }

  /** Zips up his own thread and out of sight. */
  function zipUp(): Promise<boolean> {
    begin(() => ({ x: pos.x, y: pos.y }));
    if (prefersReducedMotion()) {
      pos.y = -90;
      return Promise.resolve(true);
    }
    Object.assign(thread, { on: true, x: pos.x, y: -10, slack: 0 });
    character.setPose(pos.flip ? "invert" : "cling", { airborne: true });
    return new Promise((resolve) => {
      motion = gsap.to(pos, {
        y: -90,
        duration: 0.38,
        ease: "power2.in",
        onComplete: () => resolve(true),
        onInterrupt: () => resolve(false),
      });
    });
  }

  window.addEventListener("resize", () => {
    if (place && !motion) settle(place());
  });

  return {
    el,
    rig,
    character,
    swingTo,
    dropTo,
    zipUp,
    isMoving: () => !!motion,
    /** Climbs or lowers himself when the thing he hangs above changes size. */
    reseat() {
      if (!place || !hanging || motion) return;
      gsap.to(pos, { y: place().y, duration: prefersReducedMotion() ? 0 : 0.35, ease: "power2.out", overwrite: true });
    },
    /** A quick full turn on the spot. */
    spin() {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        rig.firstElementChild,
        { rotation: 0 },
        { rotation: 360, duration: 0.7, ease: "back.inOut(1.4)", transformOrigin: "50% 48%" },
      );
    },
  };
}
