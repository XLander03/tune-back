/**
 * Chapter 5: StellarAIWorks 2025 (Jan - Dec 2025) — 3 Animated Story Beats
 * Beat 0: Founding Engineer #1 core + orbiting hats (Hiring, CEO Sync, Business, R&D)
 * Beat 1: 9 small prototypes burst outward across the stage (continuous GenAI ideation & shipping)
 * Beat 2: Most prototypes fade with honest red-tinged marks (rough year, no solid clients)
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};

  window.PORTFOLIO_WORLDS["2025"] = {
    mount(sceneEl, ch) {
      const protos = [
        { x: 96, y: 106, tag: "2025", name: "Build 01" },
        { x: 356, y: 84, tag: "2025", name: "Build 02" },
        { x: 626, y: 102, tag: "2025", name: "Build 03" },
        { x: 74, y: 244, tag: "2025", name: "Build 04" },
        { x: 658, y: 246, tag: "2025", name: "Build 05" },
        { x: 112, y: 388, tag: "2025", name: "Build 06" },
        { x: 368, y: 406, tag: "2025", name: "Build 07" },
        { x: 616, y: 386, tag: "2025", name: "Build 08" },
      ];

      const protoSVGs = protos.map((p, idx) => {
        const cx = p.x + 92;
        const cy = p.y + 42;
        return [
          '<g class="w25-proto" data-idx="' + idx + '" transform-origin="' + cx + ' ' + cy + '">',
          '  <rect x="' + p.x + '" y="' + p.y + '" width="184" height="84" rx="12" fill="#FFFFFF" stroke="rgba(10,10,10,0.16)" stroke-width="1.3"/>',
          '  <text x="' + (p.x + 14) + '" y="' + (p.y + 26) + '" font-family="JetBrains Mono, monospace" font-size="9.5" fill="rgba(10,10,10,0.44)">' + p.tag + '</text>',
          '  <text x="' + (p.x + 14) + '" y="' + (p.y + 52) + '" font-family="Inter Tight, sans-serif" font-size="15.5" font-weight="600" fill="#0A0A0A">' + p.name + '</text>',
          '  <text class="w25-status" x="' + (p.x + 14) + '" y="' + (p.y + 72) + '" font-family="JetBrains Mono, monospace" font-size="9" fill="#E10600" opacity="0">NO SOLID CLIENT</text>',
          '</g>',
        ].join("\n");
      });

      sceneEl.innerHTML = [
        '<div class="scene-chapter-tag"><span class="dot red"></span><span>' + ch.year + ' · STELLARAIWORKS</span></div>',
        '<svg class="scene-svg w25-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
        '  <g class="w25-stage" transform-origin="460 300">',
        '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
        '    <!-- Subtle orbit rings -->',
        '    <circle cx="460" cy="276" r="142" stroke="rgba(10,10,10,0.06)" stroke-dasharray="4 6"/>',
        '    <circle cx="460" cy="276" r="228" stroke="rgba(225,6,0,0.07)" stroke-dasharray="4 6"/>',
        '',
        '    <!-- Prototype Burst Field -->',
        '    <g class="w25-protos">' + protoSVGs.join("\n") + '</g>',
        '',
        '    <!-- Center Core: Founding Engineer #1 -->',
        '    <g class="w25-core" transform-origin="460 276">',
        '      <circle cx="460" cy="276" r="78" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.8"/>',
        '      <circle cx="460" cy="276" r="68" fill="rgba(10,10,10,0.025)"/>',
        '      <text x="460" y="264" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1.4" fill="rgba(10,10,10,0.48)">FOUNDING ENG</text>',
        '      <text x="460" y="294" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="28" font-weight="600" fill="#0A0A0A">#1</text>',
        '      <text x="460" y="316" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="rgba(10,10,10,0.48)">HIRING · CEO · R&amp;D</text>',
        '    </g>',
        '  </g>',
        '</svg>',
      ].join("\n");
    },

    buildTimeline(tl, sceneEl, t) {
      const stage = sceneEl.querySelector(".w25-stage");
      tl.fromTo(sceneEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, t - 0.48)
        .fromTo(stage, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: "power3.out" }, t - 0.44);
      tl.to(stage, { scale: 0.88, opacity: 0, duration: 0.30, ease: "power3.in" }, t + 0.18)
        .to(sceneEl, { autoAlpha: 0, duration: 0.06 }, t + 0.48);
    },

    onBeat(beatIdx, sceneEl, ch, helpers) {
      const core = sceneEl.querySelector(".w25-core");
      const protos = sceneEl.querySelectorAll(".w25-proto");
      const statuses = sceneEl.querySelectorAll(".w25-status");

      const positions = [
        { left: "50%", bottom: "26px", transform: "translateX(-50%)" },
        { left: "34px", bottom: "26px" },
        { right: "34px", bottom: "26px" },
      ];
      helpers.setStoryCaption(sceneEl, ch, beatIdx, positions[beatIdx] || positions[0], () => helpers.advance());

      if (!window.gsap) return;
      if (beatIdx === 0) {
        window.gsap.fromTo(core, { scale: 0.86 }, { scale: 1, duration: 0.46, ease: "elastic.out(1.15, 0.5)" });
        window.gsap.to(protos, { opacity: 0.14, scale: 0.86, duration: 0.28 });
        window.gsap.to(statuses, { opacity: 0, duration: 0.2 });
      } else if (beatIdx === 1) {
        window.gsap.to(core, { scale: 0.94, duration: 0.25 });
        window.gsap.to(statuses, { opacity: 0, duration: 0.15 });
        window.gsap.fromTo(protos,
          { scale: 0.72, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.38, stagger: 0.045, ease: "back.out(1.6)" }
        );
      } else {
        window.gsap.to(core, { scale: 0.94, duration: 0.25 });
        // Honest rough-year fade: most prototypes dim with red-tinged NO SOLID FIT
        window.gsap.to(protos, { opacity: 0.34, scale: 0.94, duration: 0.42, stagger: 0.04, ease: "power2.out" });
        window.gsap.to(statuses, { opacity: 0.95, duration: 0.34, stagger: 0.04 });
      }
    },
  };
})();
