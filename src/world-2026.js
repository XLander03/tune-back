/**
 * Chapter 6: StellarAIWorks 2026 (2026 - Present) — 3 Animated Story Beats
 * Beat 0: Scattered prototypes converge into a live breathing blue voice waveform
 * Beat 1: Waveform closes into a glowing blue revenue loop (VOICE -> INSIGHTS -> REVENUE)
 * Beat 2: Outer R&D nodes illuminate + editable "This week: [your note here]" TODO pill
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};
  let waveRAF = null;

  window.PORTFOLIO_WORLDS["2026"] = {
    mount(sceneEl, ch) {
      const bars = [];
      const barCount = 31;
      for (let i = 0; i < barCount; i++) {
        const x = 248 + i * 14;
        const dist = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const env = Math.max(0.16, Math.cos(dist * Math.PI * 0.48));
        const h = Math.round(14 + env * 86 * (0.55 + 0.45 * Math.abs(Math.sin(i * 0.8))));
        bars.push(
          '<rect class="w26-bar" data-env="' + env.toFixed(3) + '" x="' + x + '" y="' + (278 - h / 2).toFixed(1) + '" width="5.5" height="' + h + '" rx="2.75" fill="#0047FF" opacity="0.90"/>'
        );
      }

      const thisWeek = window.PORTFOLIO_CONTENT.thisWeek || "";

      sceneEl.innerHTML = [
        '<div class="scene-chapter-tag"><span class="dot"></span><span>' + ch.year + ' · STELLARAIWORKS</span></div>',
        '<svg class="scene-svg w26-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
        '  <g class="w26-stage" transform-origin="460 278">',
        '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
        '    <!-- Baseline -->',
        '    <line x1="160" y1="278" x2="760" y2="278" stroke="rgba(10,10,10,0.08)"/>',
        '',
        '    <!-- Live Voice Waveform -->',
        '    <g class="w26-wave">' + bars.join("\n") + '</g>',
        '',
        '    <!-- Beat 1: Closed Blue Revenue Loop (Voice -> Insights -> Revenue) -->',
        '    <g class="w26-loop-group" opacity="0">',
        '      <ellipse class="w26-loop-path" cx="460" cy="278" rx="306" ry="152" stroke="#0047FF" stroke-width="2.4" stroke-dasharray="1500" stroke-dashoffset="0"/>',
        '      <!-- 3 Loop Pillars -->',
        '      <g transform="translate(154, 278)">',
        '        <rect x="-52" y="-18" width="104" height="36" rx="18" fill="#FFFFFF" stroke="#0047FF" stroke-width="1.6"/>',
        '        <text x="0" y="4" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#0047FF">VOICE</text>',
        '      </g>',
        '      <g transform="translate(460, 126)">',
        '        <rect x="-64" y="-18" width="128" height="36" rx="18" fill="#FFFFFF" stroke="#0047FF" stroke-width="1.6"/>',
        '        <text x="0" y="4" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#0047FF">INSIGHTS</text>',
        '      </g>',
        '      <g transform="translate(766, 278)">',
        '        <rect x="-64" y="-18" width="128" height="36" rx="18" fill="#0047FF"/>',
        '        <text x="0" y="4" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#FFFFFF">REVENUE</text>',
        '      </g>',
        '      <text x="460" y="454" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.4" fill="rgba(10,10,10,0.44)">CLOSING THE REVENUE LOOP · INDIA BREAKTHROUGH</text>',
        '    </g>',
        '',
        '    <!-- Beat 2: Open R&D Satellites -->',
        '    <g class="w26-rd-group" opacity="0">',
        '      <circle cx="240" cy="110" r="6" fill="#0A0A0A"/>',
        '      <text x="254" y="114" font-family="JetBrains Mono, monospace" font-size="10" fill="rgba(10,10,10,0.60)">R&amp;D LAB · ACTIVE</text>',
        '      <circle cx="670" cy="110" r="6" fill="#0047FF"/>',
        '      <text x="684" y="114" font-family="JetBrains Mono, monospace" font-size="10" fill="#0047FF">LEAD R&amp;D</text>',
        '    </g>',
        '  </g>',
        '</svg>',
        thisWeek ? '<div class="w26-week-pill" style="position: absolute; right: 24px; top: 18px; z-index: 12; display: inline-flex; align-items: center; gap: 8px; font-family: JetBrains Mono, monospace; font-size: 10px; color: rgba(10,10,10,0.62); padding: 5px 12px; border-radius: 999px; background: rgba(0,71,255,0.05); border: 1px solid rgba(0,71,255,0.20);"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0047FF;"></span><span>' + thisWeek + '</span></div>' : '',
      ].join("\n");
    },

    buildTimeline(tl, sceneEl, t) {
      const stage = sceneEl.querySelector(".w26-stage");
      tl.fromTo(sceneEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, t - 0.48)
        .fromTo(stage, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: "power3.out" }, t - 0.44);
      tl.to(stage, { scaleY: 0.12, opacity: 0, duration: 0.30, ease: "power3.in" }, t + 0.18)
        .to(sceneEl, { autoAlpha: 0, duration: 0.06 }, t + 0.48);
    },

    onBeat(beatIdx, sceneEl, ch, helpers) {
      const loopGroup = sceneEl.querySelector(".w26-loop-group");
      const loopPath = sceneEl.querySelector(".w26-loop-path");
      const rdGroup = sceneEl.querySelector(".w26-rd-group");

      const positions = [
        { left: "36px", bottom: "26px" },
        { left: "50%", bottom: "26px", transform: "translateX(-50%)" },
        { right: "36px", bottom: "26px" },
      ];
      helpers.setStoryCaption(sceneEl, ch, beatIdx, positions[beatIdx] || positions[0], () => helpers.advance());

      // Start live breathing voice waveform (stops when inactive or reduced-motion)
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && !waveRAF) {
        const bars = Array.from(sceneEl.querySelectorAll(".w26-bar"));
        const start = performance.now();
        const tick = (now) => {
          if (!sceneEl.classList.contains("is-active")) { waveRAF = null; return; }
          const sec = (now - start) * 0.0026;
          for (let i = 0; i < bars.length; i++) {
            const b = bars[i];
            const env = parseFloat(b.dataset.env || "0.5");
            const h = 14 + env * 94 * (0.45 + 0.55 * Math.abs(Math.sin(sec + i * 0.36) * Math.cos(sec * 0.58 - i * 0.16)));
            b.setAttribute("height", h.toFixed(1));
            b.setAttribute("y", (278 - h / 2).toFixed(1));
          }
          waveRAF = requestAnimationFrame(tick);
        };
        waveRAF = requestAnimationFrame(tick);
      }

      if (!window.gsap) return;
      if (beatIdx === 0) {
        window.gsap.to(loopGroup, { opacity: 0.12, duration: 0.28 });
        window.gsap.to(rdGroup, { opacity: 0, duration: 0.22 });
      } else if (beatIdx === 1) {
        window.gsap.to(loopGroup, { opacity: 1, duration: 0.25 });
        window.gsap.fromTo(loopPath, { strokeDashoffset: 1500 }, { strokeDashoffset: 0, duration: 0.85, ease: "power2.inOut" });
        window.gsap.to(rdGroup, { opacity: 0, duration: 0.2 });
      } else {
        window.gsap.to(loopGroup, { opacity: 1, duration: 0.25 });
        window.gsap.set(loopPath, { strokeDashoffset: 0 });
        window.gsap.fromTo(rdGroup, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.42, ease: "back.out(1.6)" });
      }
    },
  };
})();
