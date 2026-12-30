/** The conversation card in the middle of the web. Only renders and reports; decides nothing. */
import { LIMITS } from "../../shared/decision.js";
import { prefersReducedMotion } from "../lib/motion.js";
import { story } from "../content/story.js";

const make = (tag, cls, text) => {
  const node = document.createElement(tag);
  node.className = cls;
  if (text) node.textContent = text;
  return node;
};

export function createPanel({ onReply, onClose, onTune, onSound, onForget, onTalking }) {
  const veil = make("div", "spool-veil");
  const card = make("section", "spool-card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", "A chat with Spool");
  card.tabIndex = -1;
  card.innerHTML = `
    <p class="spool-thought"></p>
    <p class="spool-line" aria-hidden="true"></p>
    <p class="spool-sr" aria-live="polite"></p>
    <div class="spool-chips"></div>
    <form class="spool-form">
      <input type="text" maxlength="${LIMITS.visitorText}" placeholder="Or say it your way" aria-label="Your reply" autocomplete="off" />
      <button type="submit">Send</button>
    </form>
    <footer class="spool-foot">
      <button type="button" data-do="close">Break free <kbd>Esc</kbd></button>
      <span class="spool-source"></span>
      <button type="button" data-do="forget" hidden>Forget me</button>
      <button type="button" data-do="sound" aria-pressed="false">Sound off</button>
    </footer>`;
  document.body.append(veil, card);

  const $ = (sel) => card.querySelector(sel);
  const thought = $(".spool-thought");
  const line = $(".spool-line");
  const spoken = $(".spool-sr");
  const chips = $(".spool-chips");
  const form = $(".spool-form");
  const input = $("input");
  const source = $(".spool-source");
  const soundBtn = $("[data-do=sound]");
  const forgetBtn = $("[data-do=forget]");
  let typing = null;
  let returnFocus = null;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || card.classList.contains("is-thinking")) return;
    input.value = "";
    onReply(text);
  });
  $("[data-do=close]").addEventListener("click", () => onClose());
  soundBtn.addEventListener("click", () => {
    const on = onSound();
    soundBtn.textContent = on ? "Sound on" : "Sound off";
    soundBtn.setAttribute("aria-pressed", String(on));
  });
  forgetBtn.addEventListener("click", () => {
    onForget();
    forgetBtn.hidden = true;
    source.textContent = "Forgotten.";
  });
  window.addEventListener("keydown", (e) => {
    if (!card.classList.contains("is-open")) return;
    if (e.key === "Escape") return onClose();
    if (e.key !== "Tab") return;
    // Keep Tab inside the card while it is open
    const stops = [...card.querySelectorAll("button, input")].filter((n) => !n.disabled && n.offsetParent);
    const edge = e.shiftKey ? stops[0] : stops.at(-1);
    if (document.activeElement === edge || document.activeElement === card || !card.contains(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? stops.at(-1) : stops[0]).focus();
    }
  });

  function stopTyping() {
    clearTimeout(typing);
    onTalking(false);
  }

  function type(words, done) {
    stopTyping();
    line.replaceChildren();
    if (prefersReducedMotion()) {
      line.textContent = words.join(" ");
      return done();
    }
    onTalking(true);
    let i = 0;
    const next = () => {
      if (i >= words.length) {
        onTalking(false);
        return done();
      }
      const word = words[i++];
      line.append(make("span", "spool-word", word), " ");
      // Pause for breath at punctuation
      typing = setTimeout(next, /…$/.test(word) ? 950 : /[.?!]$/.test(word) ? 300 : /,$/.test(word) ? 160 : 58);
    };
    next();
  }

  return {
    el: card,
    /** Where Spool should hang: just above the card. */
    perchPoint() {
      return { x: window.innerWidth / 2, y: Math.max(64, card.offsetTop - card.offsetHeight / 2 - 34) };
    },
    open({ webbed }) {
      returnFocus = document.activeElement;
      veil.classList.toggle("is-webbed", webbed);
      veil.classList.add("is-open");
      card.classList.add("is-open");
      card.focus({ preventScroll: true });
    },
    close() {
      stopTyping();
      veil.classList.remove("is-open");
      card.classList.remove("is-open", "is-thinking");
      returnFocus?.focus?.({ preventScroll: true });
    },
    showThinking(said) {
      stopTyping();
      card.classList.add("is-thinking");
      thought.textContent = said ? `You: ${said}` : "";
      line.innerHTML = '<span class="spool-dots"><i></i><i></i><i></i></span>';
      spoken.textContent = "Spool is thinking.";
      chips.replaceChildren();
    },
    show(decision, { hasMemories }) {
      card.classList.remove("is-thinking");
      card.dataset.mood = decision.mood;
      thought.textContent = decision.thought ? `(${decision.thought})` : "";
      spoken.textContent = decision.line;
      source.textContent = decision.live ? "Replies are written by AI" : "Offline: built-in questions";
      forgetBtn.hidden = !hasMemories;
      type(decision.line.split(" "), () => {
        for (const reply of decision.replies) {
          const chip = make("button", "spool-chip", reply);
          chip.type = "button";
          chip.addEventListener("click", () => onReply(reply));
          chips.append(chip);
        }
        const chapter = story.chapters.find((ch) => ch.id === decision.tuneTo);
        if (chapter) {
          const chip = make("button", "spool-chip is-tune", `Take me to ${chapter.shortLabel}`);
          chip.type = "button";
          chip.addEventListener("click", () => onTune(chapter.id));
          chips.append(chip);
        }
      });
    },
  };
}
