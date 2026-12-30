import { on } from "./bus.ts";
import { createHaptics, FEEL } from "./haptics.ts";
import { prefersReducedMotion } from "./motion.ts";
import { sound } from "./sound.ts";

/**
 * iPhones have no vibration API, but some iOS versions tap when a switch control is toggled.
 * One tap is all it can do, so patterns become a single tap.
 */
function createSwitchTap() {
  const label = document.createElement("label");
  label.setAttribute("aria-hidden", "true");
  label.style.display = "none";
  label.innerHTML = '<input type="checkbox" switch tabindex="-1" />';
  label.addEventListener("click", (e) => e.stopPropagation());
  document.body.append(label);
  return () => label.click();
}

function createPlayer(): (pattern: number[]) => void {
  if (!window.matchMedia("(pointer: coarse)").matches) return () => {}; // Nothing to shake
  if ("vibrate" in navigator) {
    return (pattern) => {
      // Browsers refuse, and complain, until the visitor has touched the page
      if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate(pattern);
    };
  }
  return createSwitchTap();
}

const shake = createPlayer();
const haptics = createHaptics({
  isQuiet: () => document.hidden,
  play(name) {
    sound.play(name);
    if (!prefersReducedMotion()) shake(FEEL[name]);
  },
});
/** Gives something on the site its click and, on a phone, its buzz. */
export const feel = haptics.feel;

for (const type of ["pointerdown", "touchmove", "wheel", "keydown"]) {
  window.addEventListener(type, haptics.touched, { passive: true, capture: true });
}
for (const type of ["pointerdown", "keydown"]) window.addEventListener(type, () => sound.wake(), { capture: true });
// On the way down, so anything more specific a button sets off replaces it
window.addEventListener(
  "click",
  (e) => {
    if (e.target instanceof Element && e.target.closest("button, a")) feel("press");
  },
  { capture: true },
);
on("rewind", () => feel("rewind"));
on("rewind-end", () => feel("clunk"));
