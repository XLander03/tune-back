/** Small speech bubble for passing remarks and the first-visit tour. */
export function createBubble(actorEl) {
  const el = document.createElement("div");
  el.className = "spool-bubble";
  el.innerHTML = '<p aria-live="polite"></p><button type="button" hidden>Skip</button>';
  actorEl.append(el);
  const [text, skip] = el.children;
  let timer = null;
  let onSkip = null;
  skip.addEventListener("click", () => onSkip?.());

  return {
    say(line, { side = "left", ms = 0, skippable = null } = {}) {
      clearTimeout(timer);
      text.textContent = line;
      el.dataset.side = side;
      onSkip = skippable;
      skip.hidden = !skippable;
      // Nudge it back on screen when he sits near an edge
      el.style.marginLeft = el.style.marginRight = "";
      delete el.dataset.tight;
      const anchor = actorEl.getBoundingClientRect().left;
      const reach = parseFloat(getComputedStyle(el)[side === "left" ? "right" : "left"]) + el.offsetWidth + 8;
      const overflow = reach - (side === "left" ? anchor : window.innerWidth - anchor);
      if (overflow > 0) {
        const before = el.offsetWidth;
        el.dataset.tight = ""; // Wider and lower, so allow for the extra width
        el.style[side === "left" ? "marginRight" : "marginLeft"] = `${-(overflow + el.offsetWidth - before)}px`;
      }
      el.classList.add("is-open");
      if (ms) timer = setTimeout(() => this.hide(), ms);
    },
    hide() {
      clearTimeout(timer);
      el.classList.remove("is-open");
    },
  };
}
