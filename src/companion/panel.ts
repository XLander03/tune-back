/** The conversation card in the middle of the web. Only renders and reports; decides nothing. */
import { type ChapterId, LIMITS } from "../../shared/decision.ts";
import { story } from "../content/story.ts";
import { find } from "../lib/dom.ts";
import { prefersReducedMotion } from "../lib/motion.ts";
import { sound } from "../lib/sound.ts";
import type { Draft, Reply } from "./brain.ts";
import { createTypist } from "./typist.ts";

interface PanelOptions {
  onReply: (text: string) => void;
  onClose: () => void;
  onTune: (id: ChapterId) => void;
  onForget: () => void;
  onTalking: (yes: boolean) => void;
}

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = ""): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = cls;
  if (text) node.textContent = text;
  return node;
};

export function createPanel({ onReply, onClose, onTune, onForget, onTalking }: PanelOptions) {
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

  const $ = <T extends Element = HTMLElement>(sel: string) => find<T>(card, sel);
  const thought = $(".spool-thought");
  const line = $(".spool-line");
  const spoken = $(".spool-sr");
  const chips = $(".spool-chips");
  const form = $<HTMLFormElement>(".spool-form");
  const input = $<HTMLInputElement>("input");
  const source = $(".spool-source");
  const soundBtn = $("[data-do=sound]");
  const forgetBtn = $("[data-do=forget]");
  let returnFocus: Element | null = null;
  let busy = false; // A reply is on its way

  const typist = createTypist({
    add: (word) => line.append(make("span", "spool-word", word), " "),
    clear: () => line.replaceChildren(),
    onTalking,
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = "";
    onReply(text);
  });
  $("[data-do=close]").addEventListener("click", () => onClose());
  soundBtn.addEventListener("click", () => sound.toggle());
  sound.watch((on) => {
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
    const stops = [...card.querySelectorAll<HTMLElement>("button, input")].filter((n) => n.offsetParent);
    const edge = e.shiftKey ? stops[0] : stops.at(-1);
    if (document.activeElement === edge || document.activeElement === card || !card.contains(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
    }
  });

  /** Swaps the thinking dots for an empty line, once there is something to put on it. */
  function startLine(musing: string) {
    thought.textContent = musing ? `(${musing})` : "";
    if (!card.classList.contains("is-thinking")) return;
    card.classList.remove("is-thinking");
    line.replaceChildren();
  }

  function offer(label: string, cls: string, onPick: () => void) {
    const chip = make("button", cls, label);
    chip.type = "button";
    chip.addEventListener("click", onPick);
    chips.append(chip);
  }

  return {
    el: card,
    /** Where Spool should hang: just above the card. */
    perchPoint() {
      return { x: window.innerWidth / 2, y: Math.max(64, card.offsetTop - card.offsetHeight / 2 - 34) };
    },
    open({ webbed }: { webbed: boolean }) {
      returnFocus = document.activeElement;
      veil.classList.toggle("is-webbed", webbed);
      veil.classList.add("is-open");
      card.classList.add("is-open");
      card.focus({ preventScroll: true });
    },
    close() {
      typist.stop();
      busy = false;
      veil.classList.remove("is-open");
      card.classList.remove("is-open", "is-thinking");
      if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
    },
    showThinking(said = "") {
      typist.stop();
      busy = true;
      card.classList.add("is-thinking");
      thought.textContent = said ? `You: ${said}` : "";
      line.innerHTML = '<span class="spool-dots"><i></i><i></i><i></i></span>';
      spoken.textContent = "Spool is thinking.";
      chips.replaceChildren();
    },
    /** Shows what he has said so far. Reduced motion waits for the whole line instead. */
    stream(draft: Draft) {
      if (!draft.line || prefersReducedMotion()) return;
      startLine(draft.thought);
      typist.hear(draft.line);
    },
    /** The finished reply. Carries on from whatever has already been said. */
    show(reply: Reply, { hasMemories }: { hasMemories: boolean }) {
      busy = false;
      startLine(reply.thought);
      card.dataset.mood = reply.mood;
      spoken.textContent = reply.line;
      source.textContent = reply.live ? "Replies are written by AI" : "Offline: built-in questions";
      forgetBtn.hidden = !hasMemories;
      const offerReplies = () => {
        for (const text of reply.replies) offer(text, "spool-chip", () => onReply(text));
        const chapter = story.chapters.find((ch) => ch.id === reply.tuneTo);
        if (chapter) offer(`Take me to ${chapter.shortLabel}`, "spool-chip is-tune", () => onTune(chapter.id));
      };
      if (prefersReducedMotion()) {
        line.textContent = reply.line;
        offerReplies();
      } else {
        typist.finish(reply.line, offerReplies);
      }
    },
  };
}
