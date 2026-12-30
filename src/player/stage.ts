/**
 * Hi-Fi Music Player Stage & Master GSAP Timeline Orchestrator (v5)
 */
import { gsap } from "gsap";
import type { ChapterId, VisitorContext } from "../../shared/decision.ts";
import { chapterScenes } from "../chapters/index.ts";
import type { ChapterScene, SceneHelpers } from "../chapters/types.ts";
import { story } from "../content/story.ts";
import { emit } from "../lib/bus.ts";
import { byId, type Timer } from "../lib/dom.ts";
import { prefersReducedMotion } from "../lib/motion.ts";
import { sound } from "../lib/sound.ts";
import { setStoryCaption } from "./caption.ts";
import { HiFiPlayerControls } from "./controls.ts";
import { coverArt } from "./cover-art.ts";

export type Stage = ReturnType<typeof createStage>;

/** Builds the player and returns the small API the companion is allowed to use. */
export function createStage() {
  const content = story;
  const chapters = content.chapters;
  const maxT = chapters.length - 1;

  const chassisEl = byId("hifi-chassis");
  const vortexEl = byId("rewind-vortex");
  const vortexRingsEl = byId("vortex-rings");
  const vortexStreaksEl = byId("vortex-streaks");
  const displayEl = byId("player-display");
  const container = byId("worlds-container");
  const openingEl = byId("opening-screen");
  const albumStage = byId("album-cover-stage");
  const albumDots = byId("album-cover-dots");
  const scrubberTrack = byId("life-scrubber-track");
  const introChip = byId("intro-chip");
  const rewindHud = byId("rewind-hud");
  const rewindYearEl = byId("rewind-year");
  const beatReadoutEl = byId("beat-count-readout");
  const beatPipsEl = byId("beat-pips");
  const muteBtn = byId<HTMLButtonElement>("btn-mute");
  const autoBtn = byId<HTMLButtonElement>("auto-btn");
  const btnRewind = byId<HTMLButtonElement>("btn-rewind");
  const btnStartStory = byId<HTMLButtonElement>("btn-start-story");
  const btnNextBeat = byId<HTMLButtonElement>("btn-next-beat");
  const stageNextBtn = byId<HTMLButtonElement>("stage-next-btn");

  // Populate Now Playing Opening Screen
  byId("np-title").textContent = content.opening.trackTitle;
  byId("np-artist").textContent = content.opening.artistLine;
  const lyricsEl = byId("np-lyrics");
  lyricsEl.innerHTML = content.opening.lyrics.map((line, i) => `<p class="np-lyric-line${i > 0 ? " secondary" : ""}">${line}</p>`).join("");

  // Flickable 3-Cover Album Art Stack
  const photos = content.opening.photos;
  let activeCover = 0;
  const sleeveEls: HTMLElement[] = [];
  const dotEls: HTMLElement[] = [];

  function layoutCovers() {
    sleeveEls.forEach((el, idx) => {
      const rel = (idx - activeCover + photos.length) % photos.length;
      if (rel === 0) {
        el.style.zIndex = "5";
        el.style.opacity = "1";
        el.style.transform = "translate(0px, 0px) rotate(0deg) scale(1)";
      } else if (rel === 1) {
        el.style.zIndex = "3";
        el.style.opacity = "0.86";
        el.style.transform = "translate(16px, 8px) rotate(3.2deg) scale(0.95)";
      } else {
        el.style.zIndex = "1";
        el.style.opacity = "0.68";
        el.style.transform = "translate(-14px, 12px) rotate(-3.4deg) scale(0.91)";
      }
    });
    dotEls.forEach((d, idx) => d.classList.toggle("active", idx === activeCover));
  }

  photos.forEach((ph, idx) => {
    const sleeve = document.createElement("div");
    sleeve.className = "album-sleeve";
    sleeve.innerHTML = `<div class="album-sleeve-inner">${ph.src ? `<img src="${ph.src}" alt="Giridhar M"/>` : coverArt(idx)}</div>`;
    albumStage.appendChild(sleeve);
    sleeveEls.push(sleeve);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "album-dot";
    dot.setAttribute("aria-label", `Photo ${idx + 1}`);
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      activeCover = idx;
      layoutCovers();
    });
    albumDots.appendChild(dot);
    dotEls.push(dot);
  });

  albumStage.addEventListener("click", () => {
    activeCover = (activeCover + 1) % photos.length;
    layoutCovers();
  });
  layoutCovers();

  // Mount all 8 chapter scenes
  const sceneEls: HTMLElement[] = [];
  const worldMods: ChapterScene[] = [];
  chapters.forEach((ch) => {
    const sceneEl = document.createElement("section");
    sceneEl.className = "world-scene";
    sceneEl.id = `world-${ch.id}`;
    sceneEl.dataset.chapter = ch.id;
    container.appendChild(sceneEl);
    sceneEls.push(sceneEl);

    const mod = chapterScenes[ch.id];
    worldMods.push(mod);
    mod.mount(sceneEl, ch);
  });

  const masterTL = gsap.timeline({ paused: true });
  masterTL.set({}, {}, maxT);
  chapters.forEach((_, idx) => {
    worldMods[idx].buildTimeline(masterTL, sceneEls[idx], idx);
  });

  let autoAdvance = false;
  let autoTimer: Timer;

  function resetAutoTimer() {
    clearTimeout(autoTimer);
    if (!autoAdvance || controls.openingActive) return;
    autoTimer = setTimeout(() => {
      const ch = chapters[controls.activeChapter];
      if (controls.activeBeat < ch.beats.length - 1) {
        controls.goToBeat(controls.activeBeat + 1);
      } else if (controls.activeChapter < maxT) {
        controls.goToChapter(controls.activeChapter + 1);
      }
    }, 5000);
  }

  function updateStageNextLabel(chIdx: number, beatIdx: number) {
    const ch = chapters[chIdx];
    if (chIdx >= maxT) {
      stageNextBtn.textContent = "Now Playing ↺";
    } else if (beatIdx < ch.beats.length - 1) {
      stageNextBtn.textContent = "Next →";
    } else {
      const nextCh = chapters[chIdx + 1];
      stageNextBtn.textContent = `Next: ${nextCh.tunerLabel} →`;
    }
  }

  function renderBeatHeader(chIdx: number, beatIdx: number) {
    const ch = chapters[chIdx];
    if (controls.openingActive) {
      beatReadoutEl.textContent = "NOW PLAYING";
      beatPipsEl.innerHTML = "";
      return;
    }
    beatReadoutEl.textContent = `Chapter ${chIdx + 1} of ${chapters.length}`;
    beatPipsEl.innerHTML = "";
    ch.beats.forEach((_, idx) => {
      const pip = document.createElement("button");
      pip.type = "button";
      pip.className = `beat-pip${ch.tension ? " tension" : ""}${idx === beatIdx ? " active" : ""}`;
      pip.setAttribute("aria-label", `Story beat ${idx + 1}`);
      pip.addEventListener("click", () => controls.goToBeat(idx));
      beatPipsEl.appendChild(pip);
    });
    updateStageNextLabel(chIdx, beatIdx);
  }

  function showOpeningScreen(show: boolean) {
    controls.openingActive = show;
    document.body.classList.toggle("opening-active", show);
    introChip.classList.toggle("active", show);
    if (show) {
      clearTimeout(autoTimer);
      openingEl.style.pointerEvents = "auto";
      gsap.to(openingEl, { autoAlpha: 1, scale: 1, duration: 0.34, ease: "power3.out" });
      controls.updateUI();
      renderBeatHeader(controls.activeChapter, 0);
      emit("opening");
    } else {
      openingEl.style.pointerEvents = "none";
      gsap.to(openingEl, { autoAlpha: 0, scale: 0.96, duration: 0.28, ease: "power2.inOut" });
    }
  }

  function advanceStory() {
    if (controls.openingActive) {
      triggerRewind();
      return;
    }
    const ch = chapters[controls.activeChapter];
    if (controls.activeBeat < ch.beats.length - 1) {
      controls.goToBeat(controls.activeBeat + 1);
    } else if (controls.activeChapter < maxT) {
      controls.goToChapter(controls.activeChapter + 1);
    } else {
      showOpeningScreen(true);
    }
  }

  const sceneHelpers: SceneHelpers = {
    setStoryCaption,
    advance: advanceStory,
  };

  function activateChapterBeat(chIdx: number, beatIdx: number) {
    sceneEls.forEach((el, i) => el.classList.toggle("is-active", i === chIdx));
    renderBeatHeader(chIdx, beatIdx);
    const mod = worldMods[chIdx];
    mod.onBeat(beatIdx, sceneEls[chIdx], chapters[chIdx], sceneHelpers);
    resetAutoTimer();
  }

  // Impactful 2.45s Whole-Website Sink-In Vortex Rewind (respects reduced motion)
  function triggerRewind() {
    if (controls.locked) return;
    const reduced = prefersReducedMotion();
    controls.locked = true;
    document.body.classList.add("rewinding");
    showOpeningScreen(false);
    emit("rewind");

    if (reduced) {
      document.body.classList.remove("rewinding");
      controls.locked = false;
      controls.goToChapter(0, { immediate: true, force: true });
      emit("rewind-end");
      return;
    }

    const proxy = { val: controls.eraValue, year: 2026 };
    const tl = gsap.timeline({
      onComplete: () => {
        document.body.classList.remove("rewinding");
        gsap.set(chassisEl, { clearProps: "transform,filter" });
        gsap.set(vortexEl, { opacity: 0 });
        controls.locked = false;
        controls.eraValue = 0;
        controls.eraTarget = 0;
        controls.eraVel = 0;
        controls.activeChapter = 0;
        controls.activeBeat = 0;
        controls.emitEraProgress();
        controls.updateUI();
        activateChapterBeat(0, 0);
        emit("rewind-end");
      },
    });

    // Phase 1: Anticipation (0.00s - 0.24s) — slight forward swell before the pull
    tl.to(chassisEl, { scale: 1.022, rotateX: -1.6, duration: 0.22, ease: "power2.out" }, 0)
      .to(vortexEl, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0.08)
      .to(rewindHud, { autoAlpha: 1, scale: 1, duration: 0.22, ease: "power2.out" }, 0.14)
      .to(
        proxy,
        {
          val: Math.min(maxT, controls.eraValue + 0.24),
          duration: 0.2,
          ease: "power2.out",
          onUpdate: () => {
            controls.eraValue = proxy.val;
            controls.emitEraProgress();
            controls.bumpVU(0.6);
          },
        },
        0,
      )

      // Phase 2: Deep Whole-Website Sink-In Vortex Pull (0.22s - 1.42s)
      .to(
        chassisEl,
        {
          scale: 0.54,
          y: 26,
          rotateX: 11.5,
          filter: "blur(1.1px)",
          duration: 1.15,
          ease: "power3.inOut",
        },
        0.22,
      )
      .fromTo(vortexRingsEl, { rotation: 0, scale: 1.55 }, { rotation: -280, scale: 0.48, duration: 1.65, ease: "power2.inOut" }, 0.14)
      .fromTo(
        vortexStreaksEl,
        { rotation: 0, scale: 1.45, opacity: 0.9 },
        { rotation: -65, scale: 0.62, opacity: 0.3, duration: 1.65, ease: "power2.inOut" },
        0.14,
      )
      .to(
        proxy,
        {
          val: 0,
          year: 2016,
          duration: 1.22,
          ease: "power3.inOut",
          onUpdate: () => {
            controls.eraValue = proxy.val;
            controls.emitEraProgress();
            controls.bumpVU(0.92);
            const yr = Math.round(proxy.year);
            rewindYearEl.textContent = yr <= 2016 ? "CHILDHOOD" : String(yr);
          },
        },
        0.22,
      )

      // Phase 3: Emergence at Childhood with Weight & Springy Settle (1.38s - 2.38s)
      .to(rewindHud, { autoAlpha: 0, scale: 0.92, duration: 0.34, ease: "power2.inOut" }, 1.42)
      .to(
        chassisEl,
        {
          scale: 1,
          y: 0,
          rotateX: 0,
          filter: "blur(0px)",
          duration: 0.92,
          ease: "back.out(1.28)",
        },
        1.4,
      )
      .to(vortexEl, { opacity: 0, duration: 0.65, ease: "power2.out" }, 1.62);
  }

  const controls = new HiFiPlayerControls({
    chapters,
    onProgress(p: number) {
      masterTL.progress(Math.max(0, Math.min(1, p)));
    },
    onChapterSnap(chIdx: number, beatIdx: number) {
      if (controls.openingActive) showOpeningScreen(false);
      activateChapterBeat(chIdx, beatIdx);
      if (!controls.locked) emit("era", chapters[chIdx]);
    },
    onBeatChange(chIdx: number, beatIdx: number) {
      activateChapterBeat(chIdx, beatIdx);
      if (!controls.locked) emit("beat", { chapter: chapters[chIdx], beatIdx });
    },
    onFirstRewind: triggerRewind,
  });

  // Interactive Life Scrubber Bar on Opening Screen
  scrubberTrack.addEventListener("click", (e) => {
    const r = scrubberTrack.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const targetIdx = Math.round(frac * 6);
    showOpeningScreen(false);
    controls.goToChapter(targetIdx);
  });

  muteBtn.addEventListener("click", () => sound.toggle());
  sound.watch((on) => {
    muteBtn.setAttribute("aria-pressed", String(!on));
    muteBtn.title = on ? "Mute sounds" : "Turn sounds on";
  });
  introChip.addEventListener("click", () => showOpeningScreen(true));
  btnRewind.addEventListener("click", triggerRewind);
  btnStartStory.addEventListener("click", triggerRewind);
  btnNextBeat.addEventListener("click", advanceStory);
  stageNextBtn.addEventListener("click", advanceStory);

  autoBtn.addEventListener("click", () => {
    autoAdvance = !autoAdvance;
    autoBtn.classList.toggle("active", autoAdvance);
    autoBtn.textContent = autoAdvance ? "❚❚ PAUSE" : "▶ PLAY";
    if (autoAdvance && controls.openingActive) {
      triggerRewind();
    } else {
      resetAutoTimer();
    }
  });

  displayEl.addEventListener("mousemove", (e) => {
    const r = displayEl.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    displayEl.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
    displayEl.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
  });

  masterTL.progress(6 / maxT);
  controls.emitEraProgress();
  renderBeatHeader(6, 0);

  return {
    /** True while the player owns the screen and the companion should keep out of the way. */
    isBusy: () => controls.locked || autoAdvance,
    /** Stops keys and wheel reaching the player while the companion has the floor. */
    setSuspended(on: boolean) {
      controls.suspended = on;
    },
    goToChapterId(id: ChapterId) {
      const idx = chapters.findIndex((ch) => ch.id === id);
      if (idx < 0) return;
      showOpeningScreen(false);
      controls.goToChapter(idx, { force: true });
    },
    /** What the visitor is looking at right now. */
    getContext(): Pick<VisitorContext, "screen" | "chapter" | "beat"> {
      if (controls.openingActive) return { screen: "opening", chapter: null, beat: null };
      const ch = chapters[controls.activeChapter];
      return { screen: "chapter", chapter: ch.id, beat: controls.activeBeat };
    },
  };
}
