import { gsap } from "gsap";
import { prefersReducedMotion } from "../lib/motion.js";

/** Story caption. Words arrive one after another, like synced lyrics. */
export function setStoryCaption(sceneEl, chapter, beatIdx, posStyle, onNext) {
  let cap = sceneEl.querySelector(".story-caption");
  if (!cap) {
    cap = document.createElement("div");
    cap.className = "story-caption";
    sceneEl.appendChild(cap);
  }
  const beat = chapter.beats[beatIdx] || chapter.beats[0];
  const reduced = prefersReducedMotion();

  const render = () => {
    gsap.set(cap, { clearProps: "opacity,x,y,xPercent,yPercent,scale,transform" });
    cap.classList.toggle("tension", !!chapter.tension);
    for (const side of ["left", "right", "top", "bottom"]) cap.style[side] = posStyle[side] || "auto";
    cap.style.transform = posStyle.transform || "none";
    cap.onclick = () => onNext?.();

    const p = document.createElement("p");
    p.className = "story-caption-text";
    beat.text.split(" ").forEach((word, i) => {
      if (i) p.append(" ");
      const span = document.createElement("span");
      span.className = "caption-word";
      span.textContent = word;
      p.append(span);
    });
    cap.replaceChildren(p);
    if (!reduced) {
      gsap.from(p.children, { opacity: 0.08, y: 7, duration: 0.42, stagger: 0.026, ease: "power2.out" });
    }
  };

  gsap.killTweensOf(cap);
  if (reduced || !cap.firstChild) return render();
  gsap.to(cap, { opacity: 0, duration: 0.12, ease: "power2.in", onComplete: render });
}
