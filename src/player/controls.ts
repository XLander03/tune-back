/**
 * Hi-Fi Player Controls (v3): Dual Machined Rotary Knobs + Sliding Year Needle + VU Meter
 * Left Knob = Era / Chapter Tuner (0..7)
 * Right Knob = Story Beat Tuner within current chapter
 */

import { gsap } from "gsap";
import type { Chapter } from "../content/types.ts";
import { byId, type Timer } from "../lib/dom.ts";
import { notch } from "../lib/haptics.ts";
import { prefersReducedMotion } from "../lib/motion.ts";
import { feel } from "../lib/touch.ts";

const DEG_PER_ERA = 42;
const DEG_PER_BEAT = 46;
/** Fine notches felt between one stop and the next. */
const NOTCHES = 4;

interface ControlsOptions {
  chapters: Chapter[];
  onProgress: (progress: number) => void;
  onChapterSnap: (chapterIdx: number, beatIdx: number) => void;
  onBeatChange: (chapterIdx: number, beatIdx: number) => void;
  onFirstRewind: () => void;
}

interface MoveOptions {
  immediate?: boolean;
  force?: boolean;
}

type Knob = "era" | "beat";

export class HiFiPlayerControls {
  chapters: Chapter[];
  maxEra: number;
  onProgress: ControlsOptions["onProgress"];
  onChapterSnap: ControlsOptions["onChapterSnap"];
  onBeatChange: ControlsOptions["onBeatChange"];
  onFirstRewind: ControlsOptions["onFirstRewind"];

  openingActive = true;
  locked = false;
  suspended = false;

  // Left knob continuous state (starts at 2026 = index 6)
  eraValue = 6;
  eraTarget = 6;
  eraVel = 0;
  activeChapter = 6;

  // Right knob continuous state
  beatValue = 0;
  beatTarget = 0;
  beatVel = 0;
  activeBeat = 0;

  // Drag tracking
  dragWhich: Knob | null = null;
  lastAngle = 0;
  dragMoved = false;
  wheelSnapTimer: Timer;
  vuEnergy = 0;

  eraKnobEl = byId("knob-era");
  eraRotorEl = byId("knob-era-rotor");
  beatKnobEl = byId("knob-beat");
  beatRotorEl = byId("knob-beat-rotor");
  leftDotEl = byId("left-knob-dot");
  rightDotEl = byId("right-knob-dot");
  leftCapMain = byId("left-cap-main");
  leftCapSub = byId("left-cap-sub");
  rightCapMain = byId("right-cap-main");
  rightCapSub = byId("right-cap-sub");
  needleEl = byId("freq-needle");
  stopsEl = byId("freq-stops");
  brandLedEl = byId("brand-led");
  vuBars = Array.from(document.querySelectorAll<HTMLElement>("#vu-meter .vu-bar"));
  stopBtns: HTMLButtonElement[] = [];

  constructor(opts: ControlsOptions) {
    this.chapters = opts.chapters;
    this.maxEra = this.chapters.length - 1;
    this.onProgress = opts.onProgress;
    this.onChapterSnap = opts.onChapterSnap;
    this.onBeatChange = opts.onBeatChange;
    this.onFirstRewind = opts.onFirstRewind;

    this.buildKnobSVG(this.eraRotorEl, 60, true);
    this.buildKnobSVG(this.beatRotorEl, 36, false);
    this.buildFrequencyStrip();
    this.bindEvents();
    this.updateUI();
    this.startLoop();
    this.scheduleOpeningNudge();
  }

  buildKnobSVG(container: HTMLElement, tickCount: number, isEra: boolean) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 160 160");

    const ring = document.createElementNS(ns, "circle");
    ring.setAttribute("cx", "80");
    ring.setAttribute("cy", "80");
    ring.setAttribute("r", "74");
    ring.setAttribute("fill", "none");
    ring.setAttribute("stroke", "rgba(10,10,10,0.08)");
    ring.setAttribute("stroke-width", "1");
    svg.appendChild(ring);

    for (let i = 0; i < tickCount; i++) {
      const deg = (i * 360) / tickCount;
      const rad = ((deg - 90) * Math.PI) / 180;
      const major = i % (isEra ? 5 : 3) === 0;
      const r1 = major ? 63 : 67;
      const r2 = 72;
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", (80 + r1 * Math.cos(rad)).toFixed(2));
      line.setAttribute("y1", (80 + r1 * Math.sin(rad)).toFixed(2));
      line.setAttribute("x2", (80 + r2 * Math.cos(rad)).toFixed(2));
      line.setAttribute("y2", (80 + r2 * Math.sin(rad)).toFixed(2));
      line.setAttribute("stroke", major ? "rgba(10,10,10,0.42)" : "rgba(10,10,10,0.14)");
      line.setAttribute("stroke-width", major ? "1.35" : "0.85");
      line.setAttribute("stroke-linecap", "round");
      svg.appendChild(line);
    }

    // Concave machined finger dimple
    const dimple = document.createElementNS(ns, "circle");
    dimple.setAttribute("cx", "80");
    dimple.setAttribute("cy", "25");
    dimple.setAttribute("r", "6.5");
    dimple.setAttribute("fill", isEra ? "rgba(0,71,255,0.08)" : "rgba(10,10,10,0.05)");
    dimple.setAttribute("stroke", isEra ? "rgba(0,71,255,0.34)" : "rgba(10,10,10,0.18)");
    dimple.setAttribute("stroke-width", "1.1");
    svg.appendChild(dimple);

    container.appendChild(svg);
  }

  buildFrequencyStrip() {
    this.chapters.forEach((ch, idx) => {
      const pct = (idx / this.maxEra) * 100;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `freq-stop${ch.tension ? " tension" : ""}`;
      btn.style.left = `${pct.toFixed(2)}%`;
      btn.innerHTML = `<span class="freq-stop-tick"></span><span class="freq-stop-label">${ch.tunerLabel}</span>`;
      btn.addEventListener("click", () => {
        if (this.locked) return;
        this.goToChapter(idx);
      });
      this.stopsEl.appendChild(btn);
      this.stopBtns.push(btn);
    });
  }

  scheduleOpeningNudge() {
    const reduced = prefersReducedMotion();
    if (reduced) return;
    // Gentle Pixar inviting nudge on the left knob & needle after initial load
    setTimeout(() => {
      if (!this.openingActive || this.locked) return;
      gsap.fromTo(this.eraKnobEl, { rotation: 0 }, { rotation: -12, duration: 0.24, ease: "power2.out", yoyo: true, repeat: 1 });
      gsap.fromTo(this.needleEl, { rotation: 0 }, { rotation: -6, duration: 0.22, ease: "power2.out", yoyo: true, repeat: 1 });
      this.bumpVU(0.55);
    }, 950);
  }

  getAngle(el: HTMLElement, e: MouseEvent | TouchEvent) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const point = "touches" in e ? e.touches[0] : e;
    const px = point.clientX;
    const py = point.clientY;
    return (Math.atan2(py - cy, px - cx) * 180) / Math.PI;
  }

  bindEvents() {
    const startDrag = (which: Knob, el: HTMLElement) => (e: MouseEvent | TouchEvent) => {
      if (this.locked) return;
      e.preventDefault();
      this.dragWhich = which;
      this.dragMoved = false;
      this.lastAngle = this.getAngle(el, e);
      if (which === "era") this.eraVel = 0;
      else this.beatVel = 0;
      clearTimeout(this.wheelSnapTimer);
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!this.dragWhich || this.locked) return;
      e.preventDefault();
      const el = this.dragWhich === "era" ? this.eraKnobEl : this.beatKnobEl;
      const angle = this.getAngle(el, e);
      let delta = angle - this.lastAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      this.lastAngle = angle;
      if (Math.abs(delta) > 1.2) this.dragMoved = true;

      this.bumpVU(Math.min(1, Math.abs(delta) * 0.08 + 0.25));

      if (this.dragWhich === "era") {
        if (this.openingActive && delta < -1.8) {
          this.dragWhich = null;
          this.onFirstRewind();
          return;
        }
        if (this.openingActive && delta > 2.2) {
          this.openingActive = false;
          document.body.classList.remove("opening-active");
        }
        this.eraTarget = this.turn(this.eraTarget, delta / DEG_PER_ERA, this.maxEra);
        this.eraValue = this.eraTarget;
        this.emitEraProgress();
      } else {
        if (this.openingActive) return;
        const maxBeat = Math.max(0, this.chapters[this.activeChapter].beats.length - 1);
        this.beatTarget = this.turn(this.beatTarget, delta / DEG_PER_BEAT, maxBeat);
        this.beatValue = this.beatTarget;
        this.emitBeatProgress();
      }
    };

    const onEnd = () => {
      if (!this.dragWhich) return;
      const which = this.dragWhich;
      this.dragWhich = null;
      if (which === "era") {
        this.goToChapter(Math.round(this.eraTarget));
      } else {
        if (!this.dragMoved) {
          // Tapping the right knob advances cleanly to next beat!
          if (this.openingActive) {
            this.onFirstRewind();
          } else {
            this.stepBeat(1);
          }
        } else {
          this.goToBeat(Math.round(this.beatTarget));
        }
      }
    };

    this.eraKnobEl.addEventListener("mousedown", startDrag("era", this.eraKnobEl));
    this.beatKnobEl.addEventListener("mousedown", startDrag("beat", this.beatKnobEl));
    this.eraKnobEl.addEventListener("touchstart", startDrag("era", this.eraKnobEl), { passive: false });
    this.beatKnobEl.addEventListener("touchstart", startDrag("beat", this.beatKnobEl), { passive: false });
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onEnd);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);

    // Wheel over right knob tunes beats; wheel elsewhere tunes chapters
    window.addEventListener(
      "wheel",
      (e) => {
        const target = e.target as Element;
        if (this.locked || this.suspended) return;
        e.preventDefault();
        const overRight = !!target.closest(".knob-wing.right");
        const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(raw) < 2) return;
        this.bumpVU(0.5);

        if (overRight && !this.openingActive) {
          this.stepBeat(raw > 0 ? 1 : -1);
          return;
        }
        if (this.openingActive) {
          this.onFirstRewind();
          return;
        }
        const step = (raw > 0 ? 1 : -1) * Math.min(0.22, Math.abs(raw) * 0.0024);
        this.eraTarget = Math.max(0, Math.min(this.maxEra, this.eraTarget + step));
        clearTimeout(this.wheelSnapTimer);
        this.wheelSnapTimer = setTimeout(() => this.goToChapter(Math.round(this.eraTarget)), 150);
      },
      { passive: false },
    );

    // Keyboard: Left/Right = Left Knob (Era), Up/Down/Space = Right Knob (Beat)
    window.addEventListener("keydown", (e) => {
      const target = e.target as Element;
      if (this.locked || this.suspended || target.closest("input, textarea")) return;
      // Let Space press whichever button has focus instead of hijacking it
      if (e.key === " " && target.closest("button, a, [role=button]")) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (this.openingActive) {
          this.onFirstRewind();
          return;
        }
        this.goToChapter(Math.max(0, Math.round(this.eraTarget) - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (this.openingActive) {
          this.goToChapter(7);
          return;
        }
        this.goToChapter(Math.min(this.maxEra, Math.round(this.eraTarget) + 1));
      } else if (e.key === "ArrowDown" || e.key === " ") {
        e.preventDefault();
        if (this.openingActive) {
          this.onFirstRewind();
          return;
        }
        this.stepBeat(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (this.openingActive) return;
        this.stepBeat(-1);
      }
    });
  }

  /** Turns a dragged knob, with fine notches on the way and a firmer bump at either end. */
  turn(from: number, by: number, max: number) {
    const to = Math.max(0, Math.min(max, from + by));
    if (to !== from) {
      if (to === 0 || to === max) feel("stop");
      else if (notch(to, NOTCHES) !== notch(from, NOTCHES)) feel("tick");
    }
    return to;
  }

  bumpVU(amount: number) {
    this.vuEnergy = Math.min(1, Math.max(this.vuEnergy, amount));
  }

  goToChapter(idx: number, opts: MoveOptions = {}) {
    const clamped = Math.max(0, Math.min(this.maxEra, idx));
    this.eraTarget = clamped;
    this.bumpVU(0.75);

    if (opts.immediate) {
      this.eraValue = clamped;
      this.eraVel = 0;
      this.emitEraProgress();
    }

    if (clamped !== this.activeChapter || opts.force || this.openingActive) {
      this.activeChapter = clamped;
      this.activeBeat = 0;
      this.beatValue = 0;
      this.beatTarget = 0;
      this.beatVel = 0;
      this.wobbleNeedle(clamped);
      this.updateUI();
      this.onChapterSnap(clamped, 0);
    }
  }

  stepBeat(dir: number) {
    const beats = this.chapters[this.activeChapter].beats;
    if (!beats || beats.length <= 1) return;
    const next = (this.activeBeat + dir + beats.length) % beats.length;
    this.goToBeat(next);
  }

  goToBeat(beatIdx: number, opts: MoveOptions = {}) {
    const beats = this.chapters[this.activeChapter].beats;
    const maxBeat = Math.max(0, beats.length - 1);
    const clamped = Math.max(0, Math.min(maxBeat, beatIdx));
    this.beatTarget = clamped;
    this.bumpVU(0.5);
    if (opts.immediate) {
      this.beatValue = clamped;
      this.beatVel = 0;
    }
    if (clamped !== this.activeBeat || opts.force) {
      this.activeBeat = clamped;
      this.pulseRightDot();
      this.updateUI();
      this.onBeatChange(this.activeChapter, clamped);
    }
  }

  wobbleNeedle(chIdx: number) {
    feel("detent");
    const ch = this.chapters[chIdx];
    const isTension = !!ch.tension;
    this.needleEl.classList.toggle("tension", isTension);
    this.leftDotEl.classList.toggle("tension", isTension);
    this.brandLedEl.classList.toggle("tension", isTension);

    if (!prefersReducedMotion()) {
      // Pixar pendulum follow-through wobble on needle settle!
      gsap.fromTo(this.needleEl, { rotation: 4.5 }, { rotation: 0, duration: 0.52, ease: "elastic.out(1.2, 0.35)" });
      gsap.fromTo(this.leftDotEl, { scaleY: 1.45, scaleX: 0.78 }, { scaleY: 1, scaleX: 1, duration: 0.34, ease: "elastic.out(1.1, 0.5)" });
    }
  }

  pulseRightDot() {
    feel("detent");
    if (!prefersReducedMotion()) {
      gsap.fromTo(this.rightDotEl, { scaleY: 1.45, scaleX: 0.78 }, { scaleY: 1, scaleX: 1, duration: 0.32, ease: "elastic.out(1.1, 0.5)" });
    }
  }

  updateUI() {
    const ch = this.chapters[this.activeChapter];
    const beatCount = ch.beats.length;
    this.leftCapMain.textContent = ch.shortLabel;
    this.leftCapSub.textContent = this.openingActive ? "◀ REWIND" : ch.year;
    this.leftCapSub.classList.toggle("blue", this.openingActive);

    const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
    this.rightCapMain.textContent = this.openingActive ? "INTRO" : `${pad(this.activeBeat + 1)}/${pad(beatCount)}`;
    this.rightCapSub.textContent = this.openingActive ? "READY" : beatCount > 1 ? "BEAT" : "END";
    this.rightCapSub.classList.toggle("blue", !this.openingActive && beatCount > 1);

    this.stopBtns.forEach((btn, idx) => btn.classList.toggle("active", idx === this.activeChapter));

    this.eraKnobEl.setAttribute("aria-valuenow", String(this.activeChapter));
    this.eraKnobEl.setAttribute("aria-valuetext", ch.shortLabel);
    this.beatKnobEl.setAttribute("aria-valuemax", String(beatCount - 1));
    this.beatKnobEl.setAttribute("aria-valuenow", String(this.activeBeat));
  }

  emitEraProgress() {
    const p = Math.max(0, Math.min(1, this.eraValue / this.maxEra));
    this.onProgress(p);
    this.eraRotorEl.style.transform = `rotate(${(-this.eraValue * DEG_PER_ERA).toFixed(2)}deg)`;
    this.needleEl.style.left = `${(p * 100).toFixed(3)}%`;

    const nearest = Math.max(0, Math.min(this.maxEra, Math.round(this.eraValue)));
    if (nearest !== this.activeChapter && !this.locked && !this.openingActive) {
      this.activeChapter = nearest;
      this.activeBeat = 0;
      this.beatValue = 0;
      this.beatTarget = 0;
      this.wobbleNeedle(nearest);
      this.updateUI();
      this.onChapterSnap(nearest, 0);
    }
  }

  emitBeatProgress() {
    this.beatRotorEl.style.transform = `rotate(${(this.beatValue * DEG_PER_BEAT).toFixed(2)}deg)`;
    const maxBeat = Math.max(0, this.chapters[this.activeChapter].beats.length - 1);
    const nearest = Math.max(0, Math.min(maxBeat, Math.round(this.beatValue)));
    if (nearest !== this.activeBeat && !this.locked && !this.openingActive) {
      this.activeBeat = nearest;
      this.pulseRightDot();
      this.updateUI();
      this.onBeatChange(this.activeChapter, nearest);
    }
  }

  startLoop() {
    const reduced = prefersReducedMotion();
    const tick = (now: number) => {
      if (this.dragWhich !== "era" && !this.locked) {
        const diff = this.eraTarget - this.eraValue;
        if (reduced) {
          if (Math.abs(diff) > 0.0005) {
            this.eraValue = this.eraTarget;
            this.emitEraProgress();
          }
        } else if (Math.abs(diff) > 0.0004 || Math.abs(this.eraVel) > 0.0004) {
          this.eraVel += diff * 0.14;
          this.eraVel *= 0.72;
          this.eraValue += this.eraVel;
          this.eraValue = Math.max(-0.08, Math.min(this.maxEra + 0.08, this.eraValue));
          this.emitEraProgress();
        }
      }

      if (this.dragWhich !== "beat" && !this.locked) {
        const bDiff = this.beatTarget - this.beatValue;
        if (reduced) {
          if (Math.abs(bDiff) > 0.0005) {
            this.beatValue = this.beatTarget;
            this.emitBeatProgress();
          }
        } else if (Math.abs(bDiff) > 0.0004 || Math.abs(this.beatVel) > 0.0004) {
          this.beatVel += bDiff * 0.16;
          this.beatVel *= 0.7;
          this.beatValue += this.beatVel;
          this.emitBeatProgress();
        }
      }

      // Subtle VU meter decay + reactive shimmer
      if (this.vuEnergy > 0.02) {
        const isTension = !!this.chapters[this.activeChapter].tension;
        const color = isTension ? "#E10600" : "#0047FF";
        this.vuBars.forEach((bar, i) => {
          const wave = Math.abs(Math.sin(now * 0.015 + i * 0.7));
          const h = Math.max(3, Math.round(3 + this.vuEnergy * 11 * wave));
          bar.style.height = `${h}px`;
          bar.style.background = h > 6 ? color : "rgba(10,10,10,0.22)";
        });
        this.vuEnergy *= 0.9;
      } else if (this.vuEnergy > 0) {
        this.vuEnergy = 0;
        this.vuBars.forEach((bar) => {
          bar.style.height = "4px";
          bar.style.background = "rgba(10,10,10,0.16)";
        });
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
