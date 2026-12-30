/**
 * The director. Listens to the player and the visitor, asks the brain what to do,
 * and tells the body, web and card to do it.
 */
import "../styles/companion.css";
import { gsap } from "gsap";
import type { ChapterId, VisitorContext } from "../../shared/decision.ts";
import { on } from "../lib/bus.ts";
import { byId } from "../lib/dom.ts";
import { prefersReducedMotion } from "../lib/motion.ts";
import { sound } from "../lib/sound.ts";
import { feel } from "../lib/touch.ts";
import type { Stage } from "../player/stage.ts";
import { createActor } from "./actor.ts";
import { createBrain, type Draft, type Reply } from "./brain.ts";
import { createBubble } from "./bubble.ts";
import { CONFIG } from "./config.ts";
import { createIdleWatcher } from "./idle.ts";
import { createMemory } from "./memory.ts";
import { createPanel } from "./panel.ts";
import { type PerchName, perch, ROAM } from "./perches.ts";
import { createWeb } from "./web.ts";

const QUIPS: Record<ChapterId, string> = {
  childhood: "Maths for fun? Dude. Okay, respect.",
  2020: "A farewell on mute? Oh, come on, that's brutal.",
  college: "Wrong, wrong, wrong, accepted! Best feeling ever.",
  2024: "Ouch. Been there. You fall, you swing again.",
  carbon: "So he traded air. Like, actual air. Wild.",
  2025: "Eight prototypes? Dude, I've only got six legs!",
  2026: "Ooh, waveforms! Don't mind me, just nerding out.",
  yours: "Wait, a hidden track? Dude, this one's about you!",
};

interface Session {
  abort: AbortController;
  talked: boolean;
  webbed: boolean;
  /** The card is open, so what he says can be shown. */
  onStage: boolean;
  draft: Draft | null;
}

interface TourStep {
  at: PerchName;
  line: string;
  last?: boolean;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createCompanion(stage: Stage) {
  const memory = createMemory();
  const brain = createBrain(memory);
  const actor = createActor();
  const bubble = createBubble(actor.el);
  const web = createWeb({
    onEscape: () => close(),
    onPluck: (h) => {
      sound.pluck(h);
      feel("tick");
    },
  });
  const chassis = byId("hifi-chassis");

  // One conversation at a time. Aborting it cancels anything still in flight.
  let session: Session | null = null;
  const explored = new Set<ChapterId>();
  let timesWebbed = 0;

  const panel = createPanel({
    onReply: (text) => {
      if (!session) return;
      session.talked = true;
      web.loosen();
      panel.showThinking(text);
      respond(session, brain.think({ type: "reply", text }, context(), session.abort.signal, hear(session)));
    },
    onClose: () => close(),
    onTune: (id) => {
      if (session) session.talked = true;
      close();
      stage.goToChapterId(id);
    },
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
  function context(idleSeconds = 0): VisitorContext {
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

  async function start(type: "idle" | "poke", idleSeconds = 0) {
    if (session || stage.isBusy()) return;
    const mine: Session = { abort: new AbortController(), talked: false, webbed: type === "idle", onStage: false, draft: null };
    session = mine;
    stage.setSuspended(true);

    // Start thinking straight away: weaving the web covers the wait
    const thinking = brain.think({ type }, context(idleSeconds), mine.abort.signal, hear(mine));
    thinking.catch(() => {}); // Aborts are handled where it is awaited

    if (mine.webbed) {
      timesWebbed += 1;
      const spot = actor.el.getBoundingClientRect();
      bubble.say("Dude. Psst. Hey, look here…", { side: spot.left > window.innerWidth / 2 ? "left" : "right" });
      feel("psst");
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
    feel("drop");
    mine.onStage = true;
    respond(mine, thinking);
    if (mine.draft) speak(mine, mine.draft); // He may have started before the web was up
  }

  function speak(mine: Session, draft: Draft) {
    if (session !== mine) return;
    actor.character.setThinking(!draft.line);
    panel.stream(draft);
  }

  /** Passes his words to the card as they arrive, or keeps them until the card is open. */
  const hear = (mine: Session) => (draft: Draft) => {
    mine.draft = draft;
    if (mine.onStage) speak(mine, draft);
  };

  async function respond(mine: Session, thinking: Promise<Reply>) {
    actor.character.setThinking(true);
    try {
      const decision = await thinking;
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
    if (webbed) feel("free");
    gsap.to(chassis, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2)", clearProps: "transform" });
    actor.el.classList.remove("is-front");
    stage.setSuspended(false);
    if (webbed && !talked) idle.snooze();
    else idle.welcome();
    if (tour.running) tour.show();
    else actor.swingTo("hang-top");
  }

  new ResizeObserver(() => {
    if (session) actor.reseat();
  }).observe(panel.el);

  actor.rig.addEventListener("click", () => start("poke"));

  // ---- First-visit tour -------------------------------------------------
  const steps: TourStep[] = [
    {
      at: "album-top",
      line: `Hey dude! I'm ${CONFIG.name}. Giridhar's a huge Spider-Man fan, so, yeah, I got the job. Hit "Start my story"!`,
    },
    { at: "left-knob", line: "Okay, see this knob under me? Spin it. It's a time machine. Kind of." },
    {
      at: "right-knob",
      line: "And this one does the story, bit by bit. That's the tour! Just don't go quiet on me, dude. I get ideas.",
      last: true,
    },
  ];
  const tour = {
    step: 0,
    async show() {
      const n = this.step;
      const { at, line, last } = steps[n];
      bubble.hide();
      if (!(await actor.swingTo(at)) || session || this.step !== n) return;
      bubble.say(line, { side: perch(at).side, skippable: last ? null : () => this.end(), ms: last ? 6500 : 0 });
      if (n === 0) actor.character.flash("wave", 1800);
    },
    advanceFrom(n: number) {
      if (this.step !== n) return;
      this.step += 1;
      if (this.step < steps.length) this.show();
      else bubble.hide();
    },
    end() {
      this.step = steps.length;
      bubble.hide();
      actor.swingTo("hang-top");
    },
    get running() {
      return this.step < steps.length;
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
    if (!tour.running) return;
    setTimeout(() => {
      if (!session && tour.running) tour.show();
    }, 900);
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
  let perchedAt: PerchName = "hang-top";
  setInterval(() => {
    if (session || tour.running || document.hidden || stage.isBusy() || actor.isMoving() || prefersReducedMotion()) return;
    const options = ROAM.filter((p) => p !== perchedAt);
    perchedAt = options[Math.floor(Math.random() * options.length)];
    bubble.hide();
    actor.swingTo(perchedAt);
  }, 19_000);

  setTimeout(() => {
    if (!session && tour.step === 0) tour.show();
  }, 600);
}
