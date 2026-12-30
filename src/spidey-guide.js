/**
 * Polished Chibi Sticker-Style Articulated Spider-Man Companion & Guide (v6)
 * Clean extensible API (window.SpideyGuide):
 *   guide.say(text, opts)
 *   guide.goTo(target, opts)
 *   guide.hang(target)
 *   guide.react(event, payload)
 *   guide.idle()
 *   guide.skipTour()
 *   guide.setPose(poseName) // "idle" | "swing" | "flip" | "land" | "hang"
 */
(function () {
  const SPIDEY_SVG = [
    '<svg class="spidey-svg" viewBox="0 0 120 130" width="88" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
    '  <defs>',
    // Die-cut white sticker border + soft lift shadow
    '    <filter id="spidey-sticker" x="-20%" y="-20%" width="140%" height="140%">',
    '      <feMorphology in="SourceAlpha" result="DILATED" operator="dilate" radius="2.4"/>',
    '      <feFlood flood-color="#FFFFFF" flood-opacity="1" result="WHITE"/>',
    '      <feComposite in="WHITE" in2="DILATED" operator="in" result="OUTLINE"/>',
    '      <feDropShadow dx="0" dy="3" stdDeviation="3.2" flood-color="#0A0A0A" flood-opacity="0.16" result="SHADOW"/>',
    '      <feMerge>',
    '        <feMergeNode in="SHADOW"/>',
    '        <feMergeNode in="OUTLINE"/>',
    '        <feMergeNode in="SourceGraphic"/>',
    '      </feMerge>',
    '    </filter>',
    // Subtle comic shading gradients
    '    <linearGradient id="sp-red" x1="25%" y1="10%" x2="80%" y2="95%">',
    '      <stop offset="0%" stop-color="#F6221B"/>',
    '      <stop offset="58%" stop-color="#E10600"/>',
    '      <stop offset="100%" stop-color="#B50400"/>',
    '    </linearGradient>',
    '    <linearGradient id="sp-blue" x1="15%" y1="0%" x2="85%" y2="100%">',
    '      <stop offset="0%" stop-color="#1E62FF"/>',
    '      <stop offset="55%" stop-color="#0047FF"/>',
    '      <stop offset="100%" stop-color="#0030B8"/>',
    '    </linearGradient>',
    '    <linearGradient id="sp-eye" x1="20%" y1="10%" x2="80%" y2="90%">',
    '      <stop offset="0%" stop-color="#FFFFFF"/>',
    '      <stop offset="100%" stop-color="#EEF2FA"/>',
    '    </linearGradient>',
    '  </defs>',
    '  <g id="spidey-root" class="spidey-root" filter="url(#spidey-sticker)">',
    // Ground contact shadow (fades cleanly when airborne)
    '    <ellipse id="spidey-shadow" cx="60" cy="119" rx="22" ry="4.2" fill="rgba(10,10,10,0.16)"/>',

    // LEFT LEG — sculpted tapered blue thigh + cuffed red boot
    '    <g id="spidey-leg-l">',
    '      <path d="M51 84 C44 85 38 92 36 101 L44 103 C47 96 51 92 55 89 Z" fill="url(#sp-blue)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    '      <path d="M36 99 C34 106 33 111 29 114 C27 115.5 28 118 32 118 L43 117.5 C46 117 47 113 46 108 L45 100 C42 98.5 39 98.5 36 99 Z" fill="url(#sp-red)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    '      <path d="M36.5 103.5 Q40.5 105.5 44.5 103.5 M35 109.5 Q40 111.5 45 109.5" stroke="rgba(20,20,24,0.22)" stroke-width="0.7" fill="none"/>',
    '    </g>',

    // RIGHT LEG — sculpted tapered blue thigh + cuffed red boot
    '    <g id="spidey-leg-r">',
    '      <path d="M69 84 C76 85 82 92 84 101 L76 103 C73 96 69 92 65 89 Z" fill="url(#sp-blue)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    '      <path d="M84 99 C86 106 87 111 91 114 C93 115.5 92 118 88 118 L77 117.5 C74 117 73 113 74 108 L75 100 C78 98.5 81 98.5 84 99 Z" fill="url(#sp-red)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    '      <path d="M75.5 103.5 Q79.5 105.5 83.5 103.5 M75 109.5 Q80 111.5 85 109.5" stroke="rgba(20,20,24,0.22)" stroke-width="0.7" fill="none"/>',
    '    </g>',

    // LEFT ARM — sculpted blue sleeve + red gauntlet + gloved hand (balance / crouch hand)
    '    <g id="spidey-arm-l">',
    '      <path d="M47 61 C39 62 32 68 29 75 L35 78 C39 73 43 69 49 68 Z" fill="url(#sp-blue)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    '      <path d="M29 73 C25 78 23 83 24 86.5 C25 89 29 89.5 32 87 C34.5 85 35.5 81 36.5 77 Z" fill="url(#sp-red)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    '      <path d="M24 84 C21.5 84.5 21 86.5 23 87.5" stroke="#141418" stroke-width="1.2" stroke-linecap="round"/>',
    '    </g>',

    // RIGHT ARM — sculpted web-shooting / thwip / pointing arm with tracked hand tip!
    '    <g id="spidey-arm-r">',
    '      <path d="M73 61 C81 61 88 64 93 58 L89 52 C84 55 79 56 72 56 Z" fill="url(#sp-blue)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    '      <path d="M90 52 C94 48 97 44 100 41 C102.5 39 105.5 41 104 44.5 C102.5 48 99 53 93 58 Z" fill="url(#sp-red)" stroke="#141418" stroke-width="1.35" stroke-linejoin="round"/>',
    // Classic thwip fingers + exact invisible tracker dot for silk web attachment
    '      <path d="M101 41 L104.5 36.5 M103.5 43 L107.5 40.5" stroke="#141418" stroke-width="1.25" stroke-linecap="round"/>',
    '      <circle id="spidey-web-hand-tip" cx="102" cy="41" r="1" fill="transparent"/>',
    '    </g>',

    // TORSO — classic Spider-Man red V-chest, blue flanks, red waist belt, crisp spider emblem
    '    <g id="spidey-torso">',
    '      <path d="M46 58 C46 54 52 53 60 53 C68 53 74 54 74 58 L73 82 C73 87 67 90 60 90 C53 90 47 87 47 82 Z" fill="url(#sp-blue)" stroke="#141418" stroke-width="1.4" stroke-linejoin="round"/>',
    '      <path d="M48 56 C52 53.5 68 53.5 72 56 L68 78 L60 87 L52 78 Z" fill="url(#sp-red)" stroke="#141418" stroke-width="1.15" stroke-linejoin="round"/>',
    '      <path d="M47.5 80 Q60 85 72.5 80 L72 84 Q60 89 48 84 Z" fill="url(#sp-red)" stroke="#141418" stroke-width="1.1" stroke-linejoin="round"/>',
    // Delicate chest web lines
    '      <path d="M60 54 L60 85 M51 62 Q60 65 69 62 M53 71 Q60 74 67 71" stroke="rgba(20,20,24,0.22)" stroke-width="0.65" fill="none"/>',
    // Crisp mini black chest spider
    '      <circle cx="60" cy="65.5" r="2.1" fill="#141418"/>',
    '      <ellipse cx="60" cy="70" rx="2.6" ry="3.3" fill="#141418"/>',
    '      <path d="M57.5 66 L53.5 62.5 M57.5 68 L52.5 68 M57.5 70 L53.5 73.5 M62.5 66 L66.5 62.5 M62.5 68 L67.5 68 M62.5 70 L66.5 73.5" stroke="#141418" stroke-width="1.05" stroke-linecap="round"/>',
    '    </g>',

    // HEAD — well-shaped chibi Spider-Man mask, soft specular shine, fine web lines, large angled comic eyes
    '    <g id="spidey-head">',
    '      <path d="M60 11 C74 11 84 20 83 34 C82.3 45 73.5 54 60 55 C46.5 54 37.7 45 37 34 C36 20 46 11 60 11 Z" fill="url(#sp-red)" stroke="#141418" stroke-width="1.45" stroke-linejoin="round"/>',
    // Soft top-left specular highlight for plush mascot dimension
    '      <path d="M45 19 C50 14 59 13 66 15" stroke="rgba(255,255,255,0.34)" stroke-width="2.4" stroke-linecap="round"/>',
    // Fine radial + concentric web pattern originating at the nose bridge (60, 34)
    '      <path d="M60 11.5 L60 54.5 M37.5 34 L82.5 34 M44 17.5 L76 49.5 M76 17.5 L44 49.5 M50.5 13 L69.5 52.5 M69.5 13 L50.5 52.5" stroke="rgba(20,20,24,0.22)" stroke-width="0.65"/>',
    '      <path d="M47 26 Q60 22 73 26 M43 34 Q60 29 77 34 M46 43 Q60 40 74 43" stroke="rgba(20,20,24,0.18)" stroke-width="0.6" fill="none"/>',
    '      <ellipse cx="60" cy="34" rx="8.5" ry="9" stroke="rgba(20,20,24,0.16)" stroke-width="0.6" fill="none"/>',
    // Expressive Large Angled White Comic Eyes with tapered black rims
    '      <g id="spidey-eye-l">',
    '        <path d="M40.5 27.5 C46 25 54 29 56.2 38 C50 42.2 42 40.5 40.5 27.5 Z" fill="#141418"/>',
    '        <path d="M43 29.8 C47.2 28.2 52.5 31 54.2 37 C49.5 39.8 44.2 38.4 43 29.8 Z" fill="url(#sp-eye)"/>',
    '      </g>',
    '      <g id="spidey-eye-r">',
    '        <path d="M79.5 27.5 C74 25 66 29 63.8 38 C70 42.2 78 40.5 79.5 27.5 Z" fill="#141418"/>',
    '        <path d="M77 29.8 C72.8 28.2 67.5 31 65.8 37 C70.5 39.8 75.8 38.4 77 29.8 Z" fill="url(#sp-eye)"/>',
    '      </g>',
    '    </g>',
    '  </g>',
    '</svg>',
  ].join("");

  function createSpideyGuide() {
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = () => window.innerWidth <= 900;

    // 1. Full-viewport delicate silk web overlay (pointer-events: none)
    const webSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    webSvg.setAttribute("id", "spidey-web-svg");
    webSvg.setAttribute("class", "spidey-web-svg");
    webSvg.setAttribute("aria-hidden", "true");
    webSvg.innerHTML = [
      '<path id="spidey-web-glow" class="spidey-web-glow" d="" />',
      '<path id="spidey-web-line" class="spidey-web-line" d="" />',
      '<g id="spidey-web-splat" class="spidey-web-splat" opacity="0">',
      '  <circle cx="0" cy="0" r="2.2" fill="#FFFFFF" stroke="rgba(24,28,38,0.55)" stroke-width="0.9"/>',
      '  <circle cx="0" cy="0" r="5.5" fill="none" stroke="rgba(24,28,38,0.30)" stroke-width="0.75"/>',
      '  <path d="M-8 0 L8 0 M0 -8 L0 8 M-5.8 -5.8 L5.8 5.8 M-5.8 5.8 L5.8 -5.8" stroke="rgba(24,28,38,0.42)" stroke-width="0.8" stroke-linecap="round"/>',
      '</g>',
    ].join("");
    document.body.appendChild(webSvg);

    const webGlow = webSvg.querySelector("#spidey-web-glow");
    const webLine = webSvg.querySelector("#spidey-web-line");
    const webSplat = webSvg.querySelector("#spidey-web-splat");

    // 2. Spidey actor container
    const actor = document.createElement("div");
    actor.id = "spidey-actor";
    actor.className = "spidey-actor";
    actor.setAttribute("role", "button");
    actor.setAttribute("tabindex", "0");
    actor.setAttribute("aria-label", "Spider-Man guide — click for a hint or reaction");
    actor.innerHTML =
      '<div class="spidey-bubble" id="spidey-bubble" aria-live="polite">' +
      '  <p class="spidey-bubble-text" id="spidey-bubble-text"></p>' +
      '  <div class="spidey-bubble-actions" id="spidey-bubble-actions"></div>' +
      "</div>" +
      '<div class="spidey-rig-wrap" id="spidey-rig-wrap">' +
      SPIDEY_SVG +
      "</div>";
    document.body.appendChild(actor);

    const bubbleEl = actor.querySelector("#spidey-bubble");
    const bubbleTextEl = actor.querySelector("#spidey-bubble-text");
    const bubbleActionsEl = actor.querySelector("#spidey-bubble-actions");
    const rootG = actor.querySelector("#spidey-root");
    const shadowG = actor.querySelector("#spidey-shadow");
    const headG = actor.querySelector("#spidey-head");
    const torsoG = actor.querySelector("#spidey-torso");
    const armL = actor.querySelector("#spidey-arm-l");
    const armR = actor.querySelector("#spidey-arm-r");
    const legL = actor.querySelector("#spidey-leg-l");
    const legR = actor.querySelector("#spidey-leg-r");
    const eyeL = actor.querySelector("#spidey-eye-l");
    const eyeR = actor.querySelector("#spidey-eye-r");
    const handTip = actor.querySelector("#spidey-web-hand-tip");

    // Exact SVG user-space pivot points (locked so limbs never detach)
    const PIVOTS = {
      root: "60 72",
      head: "60 52",
      torso: "60 72",
      armL: "47 63",
      armR: "73 61",
      legL: "52 86",
      legR: "68 86",
      eyeL: "48 34",
      eyeR: "72 34",
    };

    function lockPivots() {
      if (!window.gsap) return;
      window.gsap.set(rootG, { svgOrigin: PIVOTS.root });
      window.gsap.set(headG, { svgOrigin: PIVOTS.head });
      window.gsap.set(torsoG, { svgOrigin: PIVOTS.torso });
      window.gsap.set(armL, { svgOrigin: PIVOTS.armL });
      window.gsap.set(armR, { svgOrigin: PIVOTS.armR });
      window.gsap.set(legL, { svgOrigin: PIVOTS.legL });
      window.gsap.set(legR, { svgOrigin: PIVOTS.legR });
      window.gsap.set(eyeL, { svgOrigin: PIVOTS.eyeL });
      window.gsap.set(eyeR, { svgOrigin: PIVOTS.eyeR });
    }
    lockPivots();

    const state = {
      x: 80,
      y: -90,
      perch: "offscreen",
      hanging: false,
      busy: false,
      tourStep: 0,
      tourDone: false,
      seen: { started: false, turnedEra: false, turnedBeat: false },
      clickCount: 0,
    };

    let idleTl = null;
    let blinkTimer = null;
    let roamTimer = null;
    let bubbleTimer = null;
    let activeMotionTl = null;

    // Exact live screen position of Spider-Man's raised web hand!
    function getHandScreenPos() {
      const r = handTip.getBoundingClientRect();
      if (r.width === 0 && r.height === 0 && r.left === 0 && r.top === 0) {
        return { x: state.x + 20, y: state.y - 16 };
      }
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    }

    // Real physical edge perches (album art top, chassis corners, above knobs, upside-down hang)
    // Strictly keeps Spider-Man & speech bubble off the tuner strip and off chapter equations!
    function getPerchCoords(name) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const chassis = document.getElementById("hifi-chassis");
      const tuner = document.querySelector(".tuner-bar");
      const display = document.getElementById("player-display");
      const album = document.getElementById("album-cover-stage");
      const leftKnob = document.getElementById("knob-era");
      const rightKnob = document.getElementById("knob-beat");

      const cr = chassis ? chassis.getBoundingClientRect() : { left: 40, top: 40, right: vw - 40, bottom: vh - 40 };
      const tr = tuner ? tuner.getBoundingClientRect() : { bottom: cr.top + 68 };
      const dr = display ? display.getBoundingClientRect() : cr;
      const safeTop = tr.bottom + 42; // Strictly below tuner strip

      const clampX = (v) => Math.max(46, Math.min(vw - 46, v));
      const clampY = (v) => Math.max(safeTop, Math.min(vh - 54, v));

      if (isMobile()) {
        switch (name) {
          case "album-top": {
            const ar = album ? album.getBoundingClientRect() : null;
            if (ar && ar.width > 0) {
              return { x: clampX(ar.right - 14), y: clampY(ar.top - 12), side: "left", anchorX: cr.right - 16, anchorY: tr.bottom + 4 };
            }
            return { x: clampX(cr.right - 44), y: clampY(tr.bottom + 54), side: "left", anchorX: cr.right - 16, anchorY: tr.bottom + 4 };
          }
          case "hang-top":
            return { x: clampX(dr.right - 38), y: clampY(tr.bottom + 78), side: "left", anchorX: clampX(dr.right - 38), anchorY: tr.bottom + 2, hang: true };
          case "left-knob":
            return { x: clampX(dr.left + 42), y: clampY(tr.bottom + 66), side: "right", anchorX: dr.left + 16, anchorY: tr.bottom + 2 };
          default:
            return { x: clampX(dr.right - 42), y: clampY(tr.bottom + 66), side: "left", anchorX: dr.right - 16, anchorY: tr.bottom + 2 };
        }
      }

      switch (name) {
        case "album-top": {
          // Sits directly on the top-right edge of the album-art sleeve, looking/pointing toward "Start my story"!
          const ar = album ? album.getBoundingClientRect() : null;
          if (ar && ar.width > 0) {
            return {
              x: clampX(ar.right - 34),
              y: clampY(ar.top - 30),
              side: "right",
              anchorX: clampX(ar.right + 10),
              anchorY: dr.top + 4,
            };
          }
          return { x: clampX(dr.left + 260), y: clampY(dr.top + 96), side: "right", anchorX: clampX(dr.left + 300), anchorY: dr.top + 4 };
        }
        case "left-knob": {
          // Perched cleanly on the left wing housing directly above the Time Tuner knob
          const lr = leftKnob ? leftKnob.getBoundingClientRect() : null;
          const x = lr ? clampX(lr.left + lr.width * 0.5) : clampX(cr.left + 112);
          const y = lr ? clampY(lr.top - 64) : clampY(safeTop + 70);
          return { x, y, side: "right", anchorX: clampX(x - 14), anchorY: tr.bottom + 4 };
        }
        case "right-knob": {
          // Perched cleanly on the right wing housing directly above the Story Beat knob
          const rr = rightKnob ? rightKnob.getBoundingClientRect() : null;
          const x = rr ? clampX(rr.left + rr.width * 0.5) : clampX(cr.right - 112);
          const y = rr ? clampY(rr.top - 64) : clampY(safeTop + 70);
          return { x, y, side: "left", anchorX: clampX(x + 14), anchorY: tr.bottom + 4 };
        }
        case "top-left":
          return { x: clampX(cr.left + 112), y: clampY(tr.bottom + 58), side: "right", anchorX: clampX(cr.left + 72), anchorY: tr.bottom + 4 };
        case "top-right":
          return { x: clampX(cr.right - 112), y: clampY(tr.bottom + 58), side: "left", anchorX: clampX(cr.right - 72), anchorY: tr.bottom + 4 };
        case "hang-top":
          // Hangs upside down from the top bezel right above the right speaker grille — 100% clear of equations & tuner!
          return { x: clampX(cr.right - 112), y: clampY(tr.bottom + 82), side: "left", anchorX: clampX(cr.right - 112), anchorY: tr.bottom + 2, hang: true };
        default:
          return { x: clampX(cr.right - 112), y: clampY(tr.bottom + 58), side: "left", anchorX: clampX(cr.right - 72), anchorY: tr.bottom + 4 };
      }
    }

    function setActorPos(x, y) {
      state.x = x;
      state.y = y;
      actor.style.transform = "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, 0)";
    }

    function drawWeb(x1, y1, x2, y2, sag = 0) {
      const mx = (x1 + x2) * 0.5;
      const my = (y1 + y2) * 0.5 + sag;
      const d = "M" + x1.toFixed(1) + " " + y1.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + x2.toFixed(1) + " " + y2.toFixed(1);
      webLine.setAttribute("d", d);
      webGlow.setAttribute("d", d);
      webLine.style.opacity = "1";
      webGlow.style.opacity = "1";
    }

    function hideWeb() {
      webLine.style.opacity = "0";
      webGlow.style.opacity = "0";
      webSplat.setAttribute("opacity", "0");
    }

    function showSplat(ax, ay) {
      webSplat.setAttribute("transform", "translate(" + ax.toFixed(1) + " " + ay.toFixed(1) + ")");
      webSplat.setAttribute("opacity", "1");
    }

    function stopIdle() {
      if (idleTl) {
        idleTl.kill();
        idleTl = null;
      }
    }

    // Distinct, readable pose setter (used by both animations & QA 3x close-up renders!)
    function setPose(poseName, dir = 1) {
      if (!window.gsap) return;
      lockPivots();
      window.gsap.set(rootG, { svgOrigin: PIVOTS.root, rotation: 0, scaleX: 1, scaleY: 1, x: 0, y: 0 });
      window.gsap.set(headG, { svgOrigin: PIVOTS.head, rotation: 0, y: 0 });
      window.gsap.set(armL, { svgOrigin: PIVOTS.armL, rotation: 0 });
      window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: 0 });
      window.gsap.set(legL, { svgOrigin: PIVOTS.legL, rotation: 0 });
      window.gsap.set(legR, { svgOrigin: PIVOTS.legR, rotation: 0 });
      window.gsap.set(shadowG, { opacity: 1, scaleX: 1 });

      if (poseName === "idle") {
        window.gsap.set(headG, { svgOrigin: PIVOTS.head, rotation: -3 });
        window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: 6 });
        return;
      }
      if (poseName === "point") {
        window.gsap.set(headG, { svgOrigin: PIVOTS.head, rotation: 7 });
        window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: 26 });
        window.gsap.set(armL, { svgOrigin: PIVOTS.armL, rotation: -8 });
        return;
      }
      if (poseName === "swing") {
        // Arm reaches straight up along web line, body trails back dynamically, knees bent!
        window.gsap.set(shadowG, { opacity: 0 });
        window.gsap.set(rootG, { svgOrigin: PIVOTS.root, rotation: -dir * 24, scaleX: 0.95, scaleY: 1.06 });
        window.gsap.set(headG, { svgOrigin: PIVOTS.head, rotation: dir * 10 });
        window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: -46 });
        window.gsap.set(armL, { svgOrigin: PIVOTS.armL, rotation: 34 });
        window.gsap.set(legL, { svgOrigin: PIVOTS.legL, rotation: dir * 28 });
        window.gsap.set(legR, { svgOrigin: PIVOTS.legR, rotation: dir * 14 });
        return;
      }
      if (poseName === "flip") {
        // Tucked somersault cannonball!
        window.gsap.set(shadowG, { opacity: 0 });
        window.gsap.set(rootG, { svgOrigin: PIVOTS.root, rotation: 135 * dir, scaleX: 0.96, scaleY: 0.96 });
        window.gsap.set(headG, { svgOrigin: PIVOTS.head, rotation: 14 });
        window.gsap.set(armL, { svgOrigin: PIVOTS.armL, rotation: -32 });
        window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: 46 });
        window.gsap.set(legL, { svgOrigin: PIVOTS.legL, rotation: -40 });
        window.gsap.set(legR, { svgOrigin: PIVOTS.legR, rotation: 40 });
        return;
      }
      if (poseName === "land") {
        // Classic Spider-Man 3-point hero crouch with squash!
        window.gsap.set(shadowG, { opacity: 1, scaleX: 1.28 });
        window.gsap.set(rootG, { svgOrigin: PIVOTS.root, scaleX: 1.18, scaleY: 0.78, y: 9 });
        window.gsap.set(headG, { svgOrigin: PIVOTS.head, rotation: 6, y: 3 });
        window.gsap.set(legL, { svgOrigin: PIVOTS.legL, rotation: 24 });
        window.gsap.set(legR, { svgOrigin: PIVOTS.legR, rotation: -24 });
        window.gsap.set(armL, { svgOrigin: PIVOTS.armL, rotation: -12 });
        window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: 38 });
        return;
      }
      if (poseName === "hang") {
        // Upside-down silk hang!
        window.gsap.set(shadowG, { opacity: 0 });
        window.gsap.set(rootG, { svgOrigin: PIVOTS.root, rotation: 180 });
        window.gsap.set(headG, { svgOrigin: PIVOTS.head, rotation: -5 });
        window.gsap.set(armL, { svgOrigin: PIVOTS.armL, rotation: -22 });
        window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: 34 });
        window.gsap.set(legL, { svgOrigin: PIVOTS.legL, rotation: -12 });
        window.gsap.set(legR, { svgOrigin: PIVOTS.legR, rotation: 12 });
      }
    }

    function startBlinkLoop() {
      clearTimeout(blinkTimer);
      const tick = () => {
        if (window.gsap && !reduced()) {
          window.gsap.to(eyeL, { svgOrigin: PIVOTS.eyeL, scaleY: 0.12, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.inOut" });
          window.gsap.to(eyeR, { svgOrigin: PIVOTS.eyeR, scaleY: 0.12, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.inOut" });
        }
        blinkTimer = setTimeout(tick, 2700 + Math.random() * 2600);
      };
      blinkTimer = setTimeout(tick, 2000);
    }

    function squintHappy() {
      if (!window.gsap || reduced()) return;
      window.gsap.fromTo(eyeL, { svgOrigin: PIVOTS.eyeL, scaleY: 1 }, { svgOrigin: PIVOTS.eyeL, scaleY: 0.65, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" });
      window.gsap.fromTo(eyeR, { svgOrigin: PIVOTS.eyeR, scaleY: 1 }, { svgOrigin: PIVOTS.eyeR, scaleY: 0.65, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" });
    }

    function idle() {
      stopIdle();
      if (!window.gsap || reduced()) return;

      if (state.hanging) {
        setPose("hang");
        const pt = getPerchCoords(state.perch);
        const ax = pt.anchorX;
        const ay = pt.anchorY;
        const sway = { angle: -4.5 };
        showSplat(ax, ay);
        drawWeb(ax, ay, state.x, state.y - 24, 0);

        idleTl = window.gsap.to(sway, {
          angle: 4.5,
          duration: 2.0,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          onUpdate: () => {
            const rad = (sway.angle * Math.PI) / 180;
            const len = Math.max(40, state.y - ay);
            const nx = ax + Math.sin(rad) * len * 0.32;
            setActorPos(nx, state.y);
            window.gsap.set(rootG, { svgOrigin: PIVOTS.root, rotation: 180 - sway.angle * 0.85 });
            drawWeb(ax, ay, nx, state.y - 24, 0);
          },
        });
        return;
      }

      setPose(state.perch === "album-top" ? "point" : "idle");
      idleTl = window.gsap.timeline({ repeat: -1, yoyo: true });
      idleTl
        .to(rootG, { svgOrigin: PIVOTS.root, y: -2.0, scaleY: 1.025, scaleX: 0.985, duration: 1.4, ease: "sine.inOut" }, 0)
        .to(headG, { svgOrigin: PIVOTS.head, rotation: state.perch === "album-top" ? 10 : 3, duration: 1.4, ease: "sine.inOut" }, 0);
    }

    function hideBubble() {
      clearTimeout(bubbleTimer);
      bubbleEl.classList.remove("visible");
    }

    function say(text, opts = {}) {
      clearTimeout(bubbleTimer);
      const side = opts.side || getPerchCoords(state.perch).side || "left";
      bubbleEl.dataset.side = side;
      bubbleTextEl.textContent = text;
      bubbleActionsEl.innerHTML = "";

      if (opts.showSkip) {
        const skip = document.createElement("button");
        skip.type = "button";
        skip.className = "spidey-bubble-btn";
        skip.textContent = "Skip";
        skip.addEventListener("click", (e) => {
          e.stopPropagation();
          skipTour();
        });
        bubbleActionsEl.appendChild(skip);
      }

      bubbleEl.classList.add("visible");
      squintHappy();

      if (opts.duration && opts.duration > 0) {
        bubbleTimer = setTimeout(() => {
          hideBubble();
          if (opts.onDone) opts.onDone();
        }, opts.duration);
      }
    }

    // Real pendulum web-swing with pixel-exact hand-tracked web line!
    function goTo(targetName, opts = {}) {
      const dest = getPerchCoords(targetName);
      const willHang = !!(opts.hang || dest.hang);

      if (activeMotionTl) {
        activeMotionTl.kill();
        activeMotionTl = null;
      }
      stopIdle();
      hideBubble();
      lockPivots();
      state.busy = true;
      state.perch = targetName;
      state.hanging = false;

      if (reduced() || !window.gsap || opts.immediate) {
        hideWeb();
        state.hanging = willHang;
        setActorPos(dest.x, dest.y);
        state.busy = false;
        idle();
        if (opts.onArrive) opts.onArrive();
        return;
      }

      const sx = state.x;
      const sy = state.y;
      const ex = dest.x;
      const ey = dest.y;
      const dir = ex >= sx ? 1 : -1;

      const tuner = document.querySelector(".tuner-bar");
      const topAnchorY = tuner ? Math.max(8, tuner.getBoundingClientRect().bottom + 2) : 14;
      const ax = (sx + ex) * 0.5 + dir * 20;
      const ay = Math.min(topAnchorY, Math.min(sy, ey) - 90);

      const rStart = Math.hypot(sx - ax, sy - ay);
      const rEnd = Math.hypot(ex - ax, ey - ay);
      const R = Math.max(95, Math.min(340, (rStart + rEnd) * 0.5));
      const a0 = Math.atan2(sy - ay, sx - ax);
      const aTarget = Math.atan2(ey - ay, ex - ax);
      const aRelease = a0 + (aTarget - a0) * 0.74;
      const rx = ax + Math.cos(aRelease) * R;
      const ry = ay + Math.sin(aRelease) * R;

      const webShoot = { p: 0 };
      const swing = { t: 0 };
      const flip = { t: 0 };

      const tl = window.gsap.timeline({
        onComplete: () => {
          activeMotionTl = null;
          state.busy = false;
          state.hanging = willHang;
          setActorPos(ex, ey);
          if (!willHang) hideWeb();
          idle();
          if (opts.onArrive) opts.onArrive();
        },
      });
      activeMotionTl = tl;

      // Phase 1: Anticipation crouch + aim raised web arm
      tl.to(rootG, { svgOrigin: PIVOTS.root, scaleX: 1.14, scaleY: 0.84, y: 6, duration: 0.13, ease: "power2.out" }, 0)
        .to(armR, { svgOrigin: PIVOTS.armR, rotation: -48, duration: 0.13, ease: "power2.out" }, 0)
        .to(shadowG, { opacity: 0.2, duration: 0.1 }, 0.08);

      // Phase 2: Thwip! Shoot fine silk web straight from his raised hand to anchor
      tl.to(
        webShoot,
        {
          p: 1,
          duration: 0.12,
          ease: "power3.out",
          onStart: () => window.gsap.set(shadowG, { opacity: 0 }),
          onUpdate: () => {
            const h = getHandScreenPos();
            const curX = h.x + (ax - h.x) * webShoot.p;
            const curY = h.y + (ay - h.y) * webShoot.p;
            drawWeb(curX, curY, h.x, h.y, (1 - webShoot.p) * 10);
          },
          onComplete: () => showSplat(ax, ay),
        },
        0.12
      );

      // Phase 3: Real Pendulum Arc Swing — raised arm points along web line, body & legs trail!
      tl.to(
        swing,
        {
          t: 1,
          duration: 0.62,
          ease: "power1.inOut",
          onStart: () => {
            window.gsap.to(rootG, { svgOrigin: PIVOTS.root, scaleX: 0.94, scaleY: 1.07, y: 0, duration: 0.16 });
            window.gsap.to(armL, { svgOrigin: PIVOTS.armL, rotation: 34, duration: 0.2 });
          },
          onUpdate: () => {
            const ang = a0 + (aRelease - a0) * swing.t;
            const rad = rStart + (R - rStart) * Math.min(1, swing.t * 1.35);
            const cx = ax + Math.cos(ang) * rad;
            const cy = ay + Math.sin(ang) * rad;
            setActorPos(cx, cy);

            const speedBell = Math.sin(swing.t * Math.PI);
            const bodyTilt = -dir * (16 + speedBell * 20);
            // Aim right arm smoothly toward anchor angle
            const toAnchorDeg = (Math.atan2(ay - cy, ax - cx) * 180) / Math.PI;
            const armRot = Math.max(-72, Math.min(-24, toAnchorDeg + 38 - bodyTilt));

            window.gsap.set(rootG, { svgOrigin: PIVOTS.root, rotation: bodyTilt });
            window.gsap.set(armR, { svgOrigin: PIVOTS.armR, rotation: armRot });
            window.gsap.set(legL, { svgOrigin: PIVOTS.legL, rotation: dir * (22 + speedBell * 14) });
            window.gsap.set(legR, { svgOrigin: PIVOTS.legR, rotation: dir * (10 + speedBell * 18) });

            const h = getHandScreenPos();
            drawWeb(ax, ay, h.x, h.y, 0);
          },
        },
        0.24
      );

      // Phase 4: Release web + Parabolic Tucked Flip!
      tl.to(
        flip,
        {
          t: 1,
          duration: 0.36,
          ease: "power2.out",
          onStart: () => {
            hideWeb();
            window.gsap.to(legL, { svgOrigin: PIVOTS.legL, rotation: -38, duration: 0.14 });
            window.gsap.to(legR, { svgOrigin: PIVOTS.legR, rotation: 38, duration: 0.14 });
            window.gsap.to(armL, { svgOrigin: PIVOTS.armL, rotation: -28, duration: 0.14 });
            window.gsap.to(armR, { svgOrigin: PIVOTS.armR, rotation: 42, duration: 0.14 });
          },
          onUpdate: () => {
            const u = flip.t;
            const cx = rx + (ex - rx) * u;
            const lift = Math.sin(u * Math.PI) * 32;
            const cy = ry + (ey - ry) * u - lift;
            setActorPos(cx, cy);
            const spinEnd = willHang ? 180 : 360 * dir;
            window.gsap.set(rootG, { svgOrigin: PIVOTS.root, rotation: spinEnd * u });
          },
        },
        0.86
      );

      // Phase 5: Hero 3-Point Crouch Squash & Spring Settle
      if (!willHang) {
        tl.to(
          rootG,
          {
            svgOrigin: PIVOTS.root,
            rotation: 0,
            scaleX: 1.2,
            scaleY: 0.76,
            y: 9,
            duration: 0.12,
            ease: "power3.out",
            onStart: () => {
              window.gsap.set(shadowG, { opacity: 1, scaleX: 1.28 });
              window.gsap.to(legL, { svgOrigin: PIVOTS.legL, rotation: 24, duration: 0.12 });
              window.gsap.to(legR, { svgOrigin: PIVOTS.legR, rotation: -24, duration: 0.12 });
              window.gsap.to(armL, { svgOrigin: PIVOTS.armL, rotation: -12, duration: 0.12 });
              window.gsap.to(armR, { svgOrigin: PIVOTS.armR, rotation: 38, duration: 0.12 });
            },
          },
          1.22
        ).to(
          rootG,
          {
            svgOrigin: PIVOTS.root,
            scaleX: 1,
            scaleY: 1,
            y: 0,
            duration: 0.3,
            ease: "elastic.out(1, 0.56)",
            onStart: () => {
              window.gsap.to(shadowG, { scaleX: 1, duration: 0.25 });
              window.gsap.to(legL, { svgOrigin: PIVOTS.legL, rotation: 0, duration: 0.25, ease: "back.out(1.5)" });
              window.gsap.to(legR, { svgOrigin: PIVOTS.legR, rotation: 0, duration: 0.25, ease: "back.out(1.5)" });
              window.gsap.to(armL, { svgOrigin: PIVOTS.armL, rotation: 0, duration: 0.25, ease: "back.out(1.5)" });
              window.gsap.to(armR, { svgOrigin: PIVOTS.armR, rotation: targetName === "album-top" ? 26 : 6, duration: 0.25, ease: "back.out(1.5)" });
            },
          },
          1.34
        );
      } else {
        tl.to(
          rootG,
          {
            svgOrigin: PIVOTS.root,
            rotation: 180,
            scaleX: 1.06,
            scaleY: 0.94,
            duration: 0.18,
            ease: "back.out(1.8)",
            onStart: () => {
              showSplat(dest.anchorX, dest.anchorY);
              drawWeb(dest.anchorX, dest.anchorY, ex, ey - 24, 0);
            },
          },
          1.22
        );
      }
    }

    function hang(targetName = "hang-top") {
      goTo(targetName, { hang: true });
    }

    // Reactive Onboarding Tour (no duplicate "Start now" button — points at main button!)
    function runTourStep(step) {
      if (state.tourDone) return;
      state.tourStep = step;

      if (step === 0) {
        if (state.seen.started) {
          runTourStep(1);
          return;
        }
        goTo("album-top", {
          onArrive: () => {
            if (state.tourDone || state.seen.started) return;
            say("Hey! I'm Spidey. Hit Start my story right there to rewind Giridhar's journey.", {
              showSkip: true,
            });
          },
        });
      } else if (step === 1) {
        if (state.seen.turnedEra) {
          runTourStep(2);
          return;
        }
        goTo("left-knob", {
          onArrive: () => {
            if (state.tourDone || state.seen.turnedEra) return;
            say("Turn the Time Tuner knob below me to jump between eras.", {
              showSkip: true,
            });
          },
        });
      } else if (step === 2) {
        if (state.seen.turnedBeat) {
          finishTour();
          return;
        }
        goTo("right-knob", {
          onArrive: () => {
            if (state.tourDone || state.seen.turnedBeat) return;
            say("Turn Story Beat below — or hit Next — to move through each moment.", {
              showSkip: true,
              duration: 6000,
              onDone: () => finishTour(),
            });
          },
        });
      } else {
        finishTour();
      }
    }

    function finishTour(quiet = false) {
      if (state.tourDone) return;
      state.tourDone = true;
      state.tourStep = 3;
      if (!quiet) {
        say("You've got it! I'll hang around — click me anytime.", { duration: 2800 });
      } else {
        hideBubble();
      }
      scheduleCompanionRoam();
    }

    function skipTour() {
      finishTour(true);
      goTo("hang-top");
    }

    function scheduleCompanionRoam() {
      clearTimeout(roamTimer);
      roamTimer = setTimeout(() => {
        if (!state.busy && state.tourDone && !document.hidden) {
          const perches = ["top-right", "top-left", "hang-top", "left-knob", "right-knob"];
          const choices = perches.filter((p) => p !== state.perch);
          const next = choices[Math.floor(Math.random() * choices.length)];
          goTo(next, { hang: next === "hang-top" });
        }
        scheduleCompanionRoam();
      }, 15000 + Math.random() * 8000);
    }

    const CHAPTER_QUIPS = {
      childhood: "Maths puzzles! Classic origin story.",
      "2020": "Lockdown graduation on mute — rough.",
      college: "Competitive programming unlocked the superpower.",
      "2024": "Plot twist! Small fast teams win.",
      carbon: "Climate infrastructure + AI — big swing.",
      "2025": "Founding engineer #1. Pure grit year.",
      "2026": "Voice insights turning into revenue. Nice!",
      yours: "Hidden track! Maybe your story is next.",
    };

    function react(event, payload) {
      if (event === "rewind") {
        state.seen.started = true;
        hideBubble();
        // Immediately shoot a web to the top right and hang on tightly during the deep rewind!
        if (activeMotionTl) { activeMotionTl.kill(); activeMotionTl = null; }
        stopIdle();
        state.busy = false;
        state.perch = "hang-top";
        state.hanging = true;
        const dest = getPerchCoords("hang-top");
        setActorPos(dest.x, dest.y);
        setPose("hang");
        showSplat(dest.anchorX, dest.anchorY);
        drawWeb(dest.anchorX, dest.anchorY, dest.x, dest.y - 24, 0);
        idle();
        say("Whoa — holding on tight!", { duration: 1800 });
        if (!state.tourDone) {
          setTimeout(() => {
            if (!state.tourDone) runTourStep(1);
          }, 2800);
        }
        return;
      }

      if (event === "eraChange") {
        state.seen.turnedEra = true;
        if (!state.tourDone && state.tourStep <= 1) {
          runTourStep(2);
          return;
        }
        if (state.tourDone && payload && payload.id && CHAPTER_QUIPS[payload.id] && Math.random() < 0.55) {
          say(CHAPTER_QUIPS[payload.id], { duration: 2800 });
        } else {
          squintHappy();
        }
        return;
      }

      if (event === "beatChange") {
        state.seen.turnedBeat = true;
        if (!state.tourDone && state.tourStep === 2) {
          finishTour();
          return;
        }
        squintHappy();
        return;
      }

      if (event === "opening") {
        if (state.tourDone) goTo("album-top");
      }
    }

    const CLICK_QUIPS = [
      "Thwip! Try dragging either knob — they snap like real hardware.",
      "Just doing friendly neighbourhood portfolio patrol.",
      "Psst — tune past 2026 to find the hidden track.",
      "Click the album cover on Now Playing to flick through photos.",
      "My spider-sense says you're gonna like 2026.",
    ];

    function onActorClick(e) {
      e.stopPropagation();
      if (state.busy) return;
      state.clickCount += 1;
      const quip = CLICK_QUIPS[(state.clickCount - 1) % CLICK_QUIPS.length];
      const perches = ["hang-top", "top-left", "top-right", "right-knob"];
      const next = perches[state.clickCount % perches.length];
      goTo(next, {
        hang: next === "hang-top",
        onArrive: () => say(quip, { duration: 3500 }),
      });
    }

    actor.addEventListener("click", onActorClick);
    actor.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActorClick(e);
      }
    });

    window.addEventListener("resize", () => {
      if (!state.busy && state.perch !== "offscreen") {
        const pt = getPerchCoords(state.perch);
        setActorPos(pt.x, pt.y);
        if (state.hanging) {
          showSplat(pt.anchorX, pt.anchorY);
          drawWeb(pt.anchorX, pt.anchorY, pt.x, pt.y - 24, 0);
        }
      }
    });

    // Arrival swing from upper-left open space onto the album art!
    setActorPos(80, -80);
    startBlinkLoop();
    setTimeout(() => {
      runTourStep(0);
    }, 600);

    return {
      say,
      goTo,
      hang,
      react,
      idle,
      skipTour,
      setPose,
      getState: () => ({ ...state }),
    };
  }

  window.addEventListener("DOMContentLoaded", () => {
    window.SpideyGuide = createSpideyGuide();
  });
})();
