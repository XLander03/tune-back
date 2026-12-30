/**
 * Hi-Fi Music Player Stage & Master GSAP Timeline Orchestrator (v5)
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};

  window.PORTFOLIO_HELPERS = {
    setStoryCaption(sceneEl, chapter, beatIdx, posStyle, onNext) {
      let cap = sceneEl.querySelector(".story-caption");
      if (!cap) {
        cap = document.createElement("div");
        cap.className = "story-caption";
        sceneEl.appendChild(cap);
      }
      const beat = chapter.beats[beatIdx] || chapter.beats[0];

      const applyPos = () => {
        if (window.gsap) window.gsap.set(cap, { clearProps: "x,y,xPercent,yPercent,scale,transform" });
        cap.classList.toggle("tension", !!chapter.tension);
        cap.style.left = posStyle.left || "auto";
        cap.style.right = posStyle.right || "auto";
        cap.style.top = posStyle.top || "auto";
        cap.style.bottom = posStyle.bottom || "auto";
        cap.style.transform = posStyle.transform || "none";
        cap.innerHTML = '<p class="story-caption-text">' + beat.text + "</p>";
        cap.onclick = () => { if (onNext) onNext(); };
      };

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || !window.gsap || !cap.innerHTML) {
        applyPos();
        if (window.gsap && !reduced) {
          window.gsap.fromTo(cap, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.34, ease: "power3.out" });
        }
        return;
      }

      window.gsap.to(cap, {
        opacity: 0,
        y: 6,
        duration: 0.12,
        ease: "power2.in",
        onComplete: () => {
          applyPos();
          window.gsap.fromTo(
            cap,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.34, ease: "power3.out" }
          );
        },
      });
    },
  };

  function initHiFiPortfolio() {
    const content = window.PORTFOLIO_CONTENT;
    const chapters = content.chapters;
    const maxT = chapters.length - 1;

    const chassisEl = document.getElementById("hifi-chassis");
    const vortexEl = document.getElementById("rewind-vortex");
    const vortexRingsEl = document.getElementById("vortex-rings");
    const vortexStreaksEl = document.getElementById("vortex-streaks");
    const displayEl = document.getElementById("player-display");
    const container = document.getElementById("worlds-container");
    const openingEl = document.getElementById("opening-screen");
    const albumStage = document.getElementById("album-cover-stage");
    const albumDots = document.getElementById("album-cover-dots");
    const scrubberTrack = document.getElementById("life-scrubber-track");
    const introChip = document.getElementById("intro-chip");
    const rewindHud = document.getElementById("rewind-hud");
    const rewindYearEl = document.getElementById("rewind-year");
    const beatReadoutEl = document.getElementById("beat-count-readout");
    const beatPipsEl = document.getElementById("beat-pips");
    const autoBtn = document.getElementById("auto-btn");
    const btnRewind = document.getElementById("btn-rewind");
    const btnStartStory = document.getElementById("btn-start-story");
    const btnNextBeat = document.getElementById("btn-next-beat");
    const stageNextBtn = document.getElementById("stage-next-btn");

    // Populate Now Playing Opening Screen
    document.getElementById("np-title").textContent = content.opening.trackTitle;
    document.getElementById("np-artist").textContent = content.opening.artistLine;
    const lyricsEl = document.getElementById("np-lyrics");
    lyricsEl.innerHTML = content.opening.lyrics
      .map((line, i) => '<p class="np-lyric-line' + (i > 0 ? " secondary" : "") + '">' + line + "</p>")
      .join("");

    // Flickable 3-Cover Album Art Stack
    const photos = content.opening.photos;
    let activeCover = 0;
    const sleeveEls = [];
    const dotEls = [];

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
      sleeve.innerHTML =
        '<div class="album-sleeve-inner">' +
        (ph.src
          ? '<img src="' + ph.src + '" alt="Giridhar M"/>'
          : '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(10,10,10,0.22)" stroke-width="1.3"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-6 6"/></svg>' +
            '<span class="album-placeholder-label">' + ph.label + "</span>") +
        "</div>";
      albumStage.appendChild(sleeve);
      sleeveEls.push(sleeve);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "album-dot";
      dot.setAttribute("aria-label", "Photo " + (idx + 1));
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
    const sceneEls = [];
    const worldMods = [];
    chapters.forEach((ch) => {
      const sceneEl = document.createElement("section");
      sceneEl.className = "world-scene";
      sceneEl.id = "world-" + ch.id;
      sceneEl.dataset.chapter = ch.id;
      container.appendChild(sceneEl);
      sceneEls.push(sceneEl);

      const mod = window.PORTFOLIO_WORLDS[ch.id];
      worldMods.push(mod);
      if (mod && mod.mount) mod.mount(sceneEl, ch);
    });

    const masterTL = window.gsap.timeline({ paused: true });
    masterTL.set({}, {}, maxT);
    chapters.forEach((ch, idx) => {
      if (worldMods[idx] && worldMods[idx].buildTimeline) {
        worldMods[idx].buildTimeline(masterTL, sceneEls[idx], idx, maxT);
      }
    });

    let autoAdvance = false;
    let autoTimer = null;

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

    function updateStageNextLabel(chIdx, beatIdx) {
      const ch = chapters[chIdx];
      if (chIdx >= maxT) {
        stageNextBtn.textContent = "Now Playing ↺";
      } else if (beatIdx < ch.beats.length - 1) {
        stageNextBtn.textContent = "Next →";
      } else {
        const nextCh = chapters[chIdx + 1];
        stageNextBtn.textContent = "Next: " + nextCh.tunerLabel + " →";
      }
    }

    function renderBeatHeader(chIdx, beatIdx) {
      const ch = chapters[chIdx];
      if (controls.openingActive) {
        beatReadoutEl.textContent = "NOW PLAYING";
        beatPipsEl.innerHTML = "";
        return;
      }
      beatReadoutEl.textContent = "Chapter " + (chIdx + 1) + " of " + chapters.length;
      beatPipsEl.innerHTML = "";
      ch.beats.forEach((_, idx) => {
        const pip = document.createElement("button");
        pip.type = "button";
        pip.className = "beat-pip" + (ch.tension ? " tension" : "") + (idx === beatIdx ? " active" : "");
        pip.setAttribute("aria-label", "Story beat " + (idx + 1));
        pip.addEventListener("click", () => controls.goToBeat(idx));
        beatPipsEl.appendChild(pip);
      });
      updateStageNextLabel(chIdx, beatIdx);
    }

    function showOpeningScreen(show) {
      controls.openingActive = show;
      document.body.classList.toggle("opening-active", show);
      introChip.classList.toggle("active", show);
      if (show) {
        clearTimeout(autoTimer);
        openingEl.style.pointerEvents = "auto";
        window.gsap.to(openingEl, { autoAlpha: 1, scale: 1, duration: 0.34, ease: "power3.out" });
        controls.updateUI();
        renderBeatHeader(controls.activeChapter, 0);
        if (window.SpideyGuide) window.SpideyGuide.react("opening");
      } else {
        openingEl.style.pointerEvents = "none";
        window.gsap.to(openingEl, { autoAlpha: 0, scale: 0.96, duration: 0.28, ease: "power2.inOut" });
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

    const sceneHelpers = {
      setStoryCaption: window.PORTFOLIO_HELPERS.setStoryCaption,
      advance: advanceStory,
    };

    function activateChapterBeat(chIdx, beatIdx) {
      sceneEls.forEach((el, i) => el.classList.toggle("is-active", i === chIdx));
      renderBeatHeader(chIdx, beatIdx);
      const mod = worldMods[chIdx];
      if (mod && mod.onBeat) {
        mod.onBeat(beatIdx, sceneEls[chIdx], chapters[chIdx], sceneHelpers);
      }
      resetAutoTimer();
    }

    // Impactful 2.45s Whole-Website Sink-In Vortex Rewind (respects reduced motion)
    function triggerRewind() {
      if (controls.locked) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      controls.locked = true;
      document.body.classList.add("rewinding");
      showOpeningScreen(false);
      if (window.SpideyGuide) window.SpideyGuide.react("rewind");

      if (reduced) {
        document.body.classList.remove("rewinding");
        controls.locked = false;
        controls.goToChapter(0, { immediate: true, force: true });
        return;
      }

      const proxy = { val: controls.eraValue, year: 2026 };
      const tl = window.gsap.timeline({
        onComplete: () => {
          document.body.classList.remove("rewinding");
          window.gsap.set(chassisEl, { clearProps: "transform,filter" });
          window.gsap.set(vortexEl, { opacity: 0 });
          controls.locked = false;
          controls.eraValue = 0;
          controls.eraTarget = 0;
          controls.eraVel = 0;
          controls.activeChapter = 0;
          controls.activeBeat = 0;
          controls.emitEraProgress();
          controls.updateUI();
          activateChapterBeat(0, 0);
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
          0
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
          0.22
        )
        .fromTo(
          vortexRingsEl,
          { rotation: 0, scale: 1.55 },
          { rotation: -280, scale: 0.48, duration: 1.65, ease: "power2.inOut" },
          0.14
        )
        .fromTo(
          vortexStreaksEl,
          { rotation: 0, scale: 1.45, opacity: 0.9 },
          { rotation: -65, scale: 0.62, opacity: 0.3, duration: 1.65, ease: "power2.inOut" },
          0.14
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
          0.22
        )

        // Phase 3: Emergence at Childhood with Weight & Springy Settle (1.38s - 2.38s)
        .to(
          rewindHud,
          { autoAlpha: 0, scale: 0.92, duration: 0.34, ease: "power2.inOut" },
          1.42
        )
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
          1.4
        )
        .to(
          vortexEl,
          { opacity: 0, duration: 0.65, ease: "power2.out" },
          1.62
        );
    }

    const controls = new window.HiFiPlayerControls({
      chapters,
      onProgress(p) {
        masterTL.progress(Math.max(0, Math.min(1, p)));
      },
      onChapterSnap(chIdx, beatIdx) {
        if (controls.openingActive) showOpeningScreen(false);
        activateChapterBeat(chIdx, beatIdx);
        if (window.SpideyGuide && !controls.locked) {
          window.SpideyGuide.react("eraChange", chapters[chIdx]);
        }
      },
      onBeatChange(chIdx, beatIdx) {
        activateChapterBeat(chIdx, beatIdx);
        if (window.SpideyGuide && !controls.locked) {
          window.SpideyGuide.react("beatChange", { chapter: chapters[chIdx], beatIdx });
        }
      },
      onFirstRewind: triggerRewind,
      onShowIntro: () => showOpeningScreen(true),
    });

    // Interactive Life Scrubber Bar on Opening Screen
    scrubberTrack.addEventListener("click", (e) => {
      const r = scrubberTrack.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const targetIdx = Math.round(frac * 6);
      showOpeningScreen(false);
      controls.goToChapter(targetIdx);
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
      displayEl.style.setProperty("--mx", (nx * 100).toFixed(1) + "%");
      displayEl.style.setProperty("--my", (ny * 100).toFixed(1) + "%");
    });

    masterTL.progress(6 / maxT);
    controls.emitEraProgress();
    renderBeatHeader(6, 0);

    window.PortfolioApp = {
      controls,
      masterTL,
      triggerRewind,
      showOpeningScreen,
      goToChapter(idx, beatIdx = 0, immediate = true) {
        showOpeningScreen(false);
        controls.goToChapter(idx, { immediate, force: true });
        if (beatIdx > 0) controls.goToBeat(beatIdx, { immediate: true, force: true });
      },
      goToBeat(beatIdx) {
        controls.goToBeat(beatIdx, { immediate: true, force: true });
      },
    };
  }

  window.addEventListener("DOMContentLoaded", initHiFiPortfolio);
})();
