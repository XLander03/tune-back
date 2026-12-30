/**
 * The director. Listens to the player and the visitor, asks the brain what to do,
 * and tells the body, web and card to do it.
 */
import { gsap } from "gsap";
import { on } from "../lib/bus.js";
import { prefersReducedMotion } from "../lib/motion.js";
import { createActor } from "./actor.js";
import { createBrain } from "./brain.js";
import { createBubble } from "./bubble.js";
import { CONFIG } from "./config.js";
import { createIdleWatcher } from "./idle.js";
import { createMemory } from "./memory.js";
import { createPanel } from "./panel.js";
import { perch, ROAM } from "./perches.js";
import { createSound } from "./sound.js";
import { createWeb } from "./web.js";

const QUIPS = {
  childhood: "Maths for fun? Dude. Okay, respect.",
  2020: "A farewell on mute? Oh, come on, that's brutal.",
  college: "Wrong, wrong, wrong, accepted! Best feeling ever.",
  2024: "Ouch. Been there. You fall, you swing again.",
  carbon: "So he traded air. Like, actual air. Wild.",
  2025: "Eight prototypes? Dude, I've only got six legs!",
  2026: "Ooh, waveforms! Don't mind me, just nerding out.",
  yours: "Wait, a hidden track? Dude, this one's about you!",
};

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createCompanion(stage) {
  const memory = createMemory();
  const brain = createBrain(memory);
  const actor = createActor();
  const bubble = createBubble(actor.el);
  const sound = createSound();
  const web = createWeb({ onEscape: () => close(), onPluck: (h) => sound.pluck(h) });
  const chassis = document.getElementById("hifi-chassis");

  // One conversation at a time. Aborting it cancels anything still in flight.
  let session = null;
  const explored = new Set();
  let timesWebbed = 0;

  const panel = createPanel({
    onReply: (text) => {
      if (!session) return;
      session.talked = true;
      web.loosen();
      respond({ type: "reply", text });
    },
    onClose: () => close(),
    onTune: (id) => {
      if (session) session.talked = true;
      close();
      stage.goToChapterId(id);
    },
    onSound: () => sound.toggle(),
    onForget: () => memory.forget(),
    onTalking: (yes) => actor.character.setTalking(yes),
  });

  const idle = createIdleWatcher({
    seconds: CONFIG.idleSeconds,
    backoff: CONFIG.backoff,
    maxFires: CONFIG.maxWebUps,
    isBlocked: () => !!session || document.hidden || stage.isBusy(),
    onIdle: (seconds) => start("idle", seconds),
  });
  for (const type of ["pointermove", "pointerdown", "wheel", "keydown", "touchstart"]) {
    window.addEventListener(type, () => idle.activity(), { passive: true, capture: true });
  }
  setInterval(() => idle.tick(), 1000);

  // ---- Conversation -----------------------------------------------------
  function context(idleSeconds = 0) {
    return {
      ...stage.getContext(),
      idleSeconds,
      visits: memory.visits,
      timesWebbed,
      hour: new Date().getHours(),
      explored: [...explored],
      memories: memory.notes,
    };
  }

  async function start(type, idleSeconds) {
    if (session || stage.isBusy()) return;
    const mine = { abort: new AbortController(), talked: false, webbed: type === "idle" };
    session = mine;
    stage.setSuspended(true);

    // Start thinking straight away: weaving the web covers the wait
    const thinking = brain.think({ type }, context(idleSeconds), mine.abort.signal);
    thinking.catch(() => {}); // Aborts are handled where it is awaited

    if (mine.webbed) {
      timesWebbed += 1;
      const spot = actor.el.getBoundingClientRect();
      bubble.say("Dude. Psst. Hey, look here…", { side: spot.left > window.innerWidth / 2 ? "left" : "right" });
      actor.character.flash("wave", 900);
      await pause(1000);
      if (session !== mine) return;
      bubble.hide();
      actor.zipUp();
      if (!prefersReducedMotion()) gsap.to(chassis, { scale: 0.975, rotation: -0.35, duration: 0.9, ease: "elastic.out(1, 0.5)" });
      await web.weave();
    } else {
      bubble.hide();
      await actor.zipUp();
    }
    if (session !== mine) return;

    panel.showThinking();
    panel.open({ webbed: mine.webbed });
    actor.el.classList.add("is-front");
    actor.dropTo(() => panel.perchPoint());
    respond(null, thinking);
  }

  async function respond(event, already = null) {
    const mine = session;
    actor.character.setThinking(true);
    if (event) panel.showThinking(event.text);
    try {
      const decision = await (already ?? brain.think(event, context(), mine.abort.signal));
      if (session !== mine) return;
      actor.character.setThinking(false);
      actor.character.setMood(decision.mood);
      panel.show(decision, { hasMemories: memory.notes.length > 0 });
      if (decision.gesture === "spin") actor.spin();
      else if (decision.gesture === "bounce") actor.character.squash(0.3);
      else if (decision.gesture !== "none") actor.character.flash(decision.gesture, 2600);
    } catch (err) {
      if (session === mine) {
        console.error("[Spool]", err);
        close();
      }
    }
  }

  function close() {
    if (!session) return;
    const { abort, talked, webbed } = session;
    session = null;
    abort.abort();
    actor.character.setThinking(false);
    actor.character.setMood("curious");
    panel.close();
    web.release();
    gsap.to(chassis, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2)", clearProps: "transform" });
    actor.el.classList.remove("is-front");
    stage.setSuspended(false);
    if (webbed && !talked) idle.snooze();
    else idle.welcome();
    if (tour.step < tour.steps.length) tour.show();
    else actor.swingTo("hang-top");
  }

  new ResizeObserver(() => session && actor.reseat()).observe(panel.el);

  actor.rig.addEventListener("click", () => start("poke"));

  // ---- First-visit tour -------------------------------------------------
  const tour = {
    step: 0,
    steps: [
      { at: "album-top", line: `Hey dude! I'm ${CONFIG.name}. Giridhar's a huge Spider-Man fan, so, yeah, I got the job. Hit "Start my story"!` },
      { at: "left-knob", line: "Okay, see this knob under me? Spin it. It's a time machine. Kind of." },
      { at: "right-knob", line: "And this one does the story, bit by bit. That's the tour! Just don't go quiet on me, dude. I get ideas.", last: true },
    ],
    async show() {
      const n = this.step;
      const { at, line, last } = this.steps[n];
      bubble.hide();
      if (!(await actor.swingTo(at)) || session || this.step !== n) return;
      bubble.say(line, { side: perch(at).side, skippable: last ? null : () => this.end(), ms: last ? 6500 : 0 });
      if (n === 0) actor.character.flash("wave", 1800);
    },
    advanceFrom(n) {
      if (this.step !== n) return;
      this.step += 1;
      if (this.step < this.steps.length) this.show();
      else bubble.hide();
    },
    end() {
      this.step = this.steps.length;
      bubble.hide();
      actor.swingTo("hang-top");
    },
    get running() {
      return this.step < this.steps.length;
    },
  };

  // ---- Reacting to the player -------------------------------------------
  on("rewind", () => {
    bubble.hide();
    if (tour.step === 0) tour.step = 1;
    actor.swingTo("hang-top").then((arrived) => {
      if (!arrived) return;
      bubble.say("Whoa, whoa, whoa! Not ready, not ready!", { side: perch("hang-top").side, ms: 1500 });
    });
  });
  on("rewind-end", () => {
    explored.add("childhood");
    if (tour.running) setTimeout(() => !session && tour.running && tour.show(), 900);
  });
  on("era", (chapter) => {
    explored.add(chapter.id);
    if (session) return;
    if (tour.running) {
      if (tour.step === 0) tour.step = 1;
      tour.advanceFrom(1);
      return;
    }
    bubble.hide(); // Don't let a remark about the last chapter linger
    if (actor.isMoving()) return;
    actor.character.squash(0.18);
    if (Math.random() < 0.6) {
      const { left } = actor.el.getBoundingClientRect();
      bubble.say(QUIPS[chapter.id], { side: left > window.innerWidth / 2 ? "left" : "right", ms: 3000 });
    }
  });
  on("beat", () => {
    if (session) return;
    if (tour.running) tour.advanceFrom(2);
    else actor.character.squash(0.12);
  });
  on("opening", () => {
    if (!session && !tour.running) actor.swingTo("album-top");
  });

  // Wander when nothing else is going on
  let perchedAt = "hang-top";
  setInterval(() => {
    if (session || tour.running || document.hidden || stage.isBusy() || actor.isMoving() || prefersReducedMotion()) return;
    const options = ROAM.filter((p) => p !== perchedAt);
    perchedAt = options[Math.floor(Math.random() * options.length)];
    bubble.hide();
    actor.swingTo(perchedAt);
  }, 19_000);

  setTimeout(() => !session && tour.step === 0 && tour.show(), 600);
}
