/**
 * Chapter 7: Yours? (Open Channel) — 1 Calm Beat
 */

import { gsap } from "gsap";
import { story } from "../content/story.ts";
import { prefersReducedMotion } from "../lib/motion.ts";
import type { ChapterScene } from "./types.ts";

const scene: ChapterScene = {
  mount(sceneEl, ch) {
    const contact = story.contact;
    sceneEl.innerHTML = [
      '<div class="scene-chapter-tag"><span class="dot"></span><span>HIDDEN TRACK · NEXT</span></div>',
      '<svg class="scene-svg wy-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
      '  <g class="wy-stage" transform-origin="460 300">',
      '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
      '    <line x1="80" y1="300" x2="840" y2="300" stroke="rgba(10,10,10,0.08)"/>',
      '    <circle class="wy-ring" cx="460" cy="300" r="224" stroke="rgba(0,71,255,0.07)"/>',
      '    <circle class="wy-ring" cx="460" cy="300" r="158" stroke="rgba(0,71,255,0.13)"/>',
      '    <circle class="wy-ring" cx="460" cy="300" r="96" stroke="rgba(0,71,255,0.22)" stroke-width="1.2"/>',
      '    <circle cx="460" cy="142" r="7" fill="#0047FF"/>',
      "  </g>",
      "</svg>",
      '<div style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 15; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; background: rgba(255,255,255,0.88); backdrop-filter: blur(12px); padding: 28px 36px; border-radius: 18px;">',
      '  <h2 style="font-size: clamp(36px, 4vw, 52px); font-weight: 600; letter-spacing: -0.036em; color: #0A0A0A;">Yours?</h2>',
      `  <p style="font-size: 17px; color: rgba(10,10,10,0.74);">${ch.beats[0].text}</p>`,
      `  <a href="mailto:${contact.email}" style="margin-top: 6px; display: inline-flex; align-items: center; gap: 10px; padding: 12px 22px; border-radius: 999px; border: 1.4px solid rgba(0,71,255,0.38); background: rgba(0,71,255,0.06); color: #0047FF; font-family: JetBrains Mono, monospace; font-size: 14px; font-weight: 500; text-decoration: none;">`,
      `    <span>${contact.emailLabel}</span><span aria-hidden="true">→</span>`,
      "  </a>",
      "</div>",
    ].join("\n");
  },

  buildTimeline(tl, sceneEl, t) {
    const rings = sceneEl.querySelectorAll(".wy-ring");
    tl.fromTo(sceneEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.14 }, t - 0.48).fromTo(
      rings,
      { scale: 0.45, opacity: 0, transformOrigin: "460px 300px" },
      { scale: 1, opacity: 1, duration: 0.36, stagger: 0.055, ease: "power3.out" },
      t - 0.36,
    );
  },

  onBeat(_beatIdx, sceneEl) {
    const rings = sceneEl.querySelectorAll(".wy-ring");
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        rings,
        { scale: 0.92, opacity: 0.5 },
        { scale: 1, opacity: 1, duration: 0.85, stagger: 0.12, ease: "elastic.out(1, 0.55)" },
      );
    }
  },
};

export default scene;
