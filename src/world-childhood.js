/**
 * Chapter 0: Childhood (Until 2020) — 3 Animated Story Beats on Full-Bleed Graph Paper
 * Beat 0: Circle & triangle draw on graph paper -> "obsessed with maths"
 * Beat 1: Red tension strike on "? unsolvable" -> "looks unsolvable, still get to an answer"
 * Beat 2: Blue altitude insight + QED squash-and-stretch stamp -> "led me to choose engineering"
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};

  window.PORTFOLIO_WORLDS.childhood = {
    mount(sceneEl, ch) {
      const grid = [];
      for (let x = 0; x <= 920; x += 28) {
        const major = x % 112 === 0;
        grid.push('<line x1="' + x + '" y1="0" x2="' + x + '" y2="600" stroke="rgba(10,10,10,' + (major ? "0.08" : "0.035") + ')" stroke-width="' + (major ? "1" : "0.7") + '"/>');
      }
      for (let y = 0; y <= 600; y += 28) {
        const major = y % 112 === 0;
        grid.push('<line x1="0" y1="' + y + '" x2="920" y2="' + y + '" stroke="rgba(10,10,10,' + (major ? "0.08" : "0.035") + ')" stroke-width="' + (major ? "1" : "0.7") + '"/>');
      }

      sceneEl.innerHTML = [
        '<div class="scene-chapter-tag"><span class="dot"></span><span>' + ch.year + ' · ' + ch.shortLabel + '</span></div>',
        '<svg class="scene-svg ch-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
        '  <g class="ch-paper" transform-origin="460 300">',
        '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
        '    <g>' + grid.join("") + '</g>',
        '    <!-- Large Centred Geometric Proof -->',
        '    <circle class="ch-circle" cx="350" cy="286" r="164" stroke="#0A0A0A" stroke-width="2" stroke-dasharray="1040" stroke-dashoffset="0"/>',
        '    <path class="ch-tri" d="M 186 286 L 514 286 L 424 140 Z" stroke="#0A0A0A" stroke-width="2.2" stroke-linejoin="round" stroke-dasharray="900" stroke-dashoffset="0"/>',
        '    <circle cx="186" cy="286" r="4.5" fill="#0A0A0A"/>',
        '    <circle cx="514" cy="286" r="4.5" fill="#0A0A0A"/>',
        '    <circle class="ch-apex" cx="424" cy="140" r="6" fill="#0047FF"/>',
        '',
        '    <!-- Beat 1: Red Tension ("unsolvable") -->',
        '    <g class="ch-tension-group">',
        '      <text x="572" y="182" font-family="JetBrains Mono, monospace" font-size="18" fill="#0A0A0A">a² + b² = c²</text>',
        '      <text x="572" y="218" font-family="JetBrains Mono, monospace" font-size="15.5" fill="rgba(10,10,10,0.48)">given: ? unsolvable</text>',
        '      <path class="ch-strike" d="M 566 213 L 780 213" stroke="#E10600" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="230" stroke-dashoffset="0"/>',
        '      <text x="572" y="246" font-family="JetBrains Mono, monospace" font-size="12" fill="#E10600">dead end → reframe</text>',
        '    </g>',
        '',
        '    <!-- Beat 2: Blue Insight & QED Stamp -->',
        '    <g class="ch-solve-group">',
        '      <path class="ch-insight" d="M 424 140 L 424 286" stroke="#0047FF" stroke-width="2.8" stroke-dasharray="160" stroke-dashoffset="0"/>',
        '      <rect x="408" y="270" width="16" height="16" stroke="#0047FF" stroke-width="1.8" fill="rgba(0,71,255,0.10)"/>',
        '      <path class="ch-arc" d="M 436 218 Q 504 328 568 332" stroke="#0047FF" stroke-width="2" stroke-dasharray="5 5" fill="none"/>',
        '      <text x="572" y="338" font-family="JetBrains Mono, monospace" font-size="21" font-weight="600" fill="#0047FF">h² = p · q</text>',
        '      <text x="572" y="376" font-family="JetBrains Mono, monospace" font-size="17" fill="#0A0A0A">∴ solved.</text>',
        '      <g class="ch-qed" transform-origin="736 370">',
        '        <rect x="720" y="354" width="32" height="32" rx="6" fill="#0047FF"/>',
        '        <text x="736" y="375" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#FFFFFF">■</text>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>',
      ].join("\n");
    },

    buildTimeline(tl, sceneEl, t) {
      const paper = sceneEl.querySelector(".ch-paper");
      tl.set(sceneEl, { autoAlpha: 1 }, 0);
      tl.set(paper, { scale: 1, rotation: 0, opacity: 1 }, 0);
      // Morph out into 2020 video grid
      tl.to(paper, { scaleX: 1.02, scaleY: 0.97, rotation: -0.8, duration: 0.08, ease: "power2.out" }, t + 0.12)
        .to(paper, { scale: 0.88, rotation: 0, opacity: 0, duration: 0.32, ease: "power3.in" }, t + 0.20)
        .to(sceneEl, { autoAlpha: 0, duration: 0.06 }, t + 0.50);
    },

    onBeat(beatIdx, sceneEl, ch, helpers) {
      const circle = sceneEl.querySelector(".ch-circle");
      const tri = sceneEl.querySelector(".ch-tri");
      const tension = sceneEl.querySelector(".ch-tension-group");
      const strike = sceneEl.querySelector(".ch-strike");
      const solve = sceneEl.querySelector(".ch-solve-group");
      const insight = sceneEl.querySelector(".ch-insight");
      const qed = sceneEl.querySelector(".ch-qed");

      const positions = [
        { left: "34px", bottom: "28px" },
        { right: "36px", top: "48px" },
        { right: "36px", bottom: "28px" },
      ];
      helpers.setStoryCaption(sceneEl, ch, beatIdx, positions[beatIdx] || positions[0], () => helpers.advance());

      if (!window.gsap) return;
      if (beatIdx === 0) {
        window.gsap.fromTo(circle, { strokeDashoffset: 1040 }, { strokeDashoffset: 0, duration: 0.65, ease: "power2.inOut" });
        window.gsap.fromTo(tri, { strokeDashoffset: 900 }, { strokeDashoffset: 0, duration: 0.55, delay: 0.15, ease: "power2.out" });
        window.gsap.to(tension, { opacity: 0.18, duration: 0.25 });
        window.gsap.to(solve, { opacity: 0.08, duration: 0.25 });
      } else if (beatIdx === 1) {
        window.gsap.set([circle, tri], { strokeDashoffset: 0 });
        window.gsap.to(tension, { opacity: 1, duration: 0.28 });
        window.gsap.fromTo(strike, { strokeDashoffset: 230 }, { strokeDashoffset: 0, duration: 0.42, ease: "power3.inOut" });
        window.gsap.to(solve, { opacity: 0.12, duration: 0.25 });
      } else {
        window.gsap.set([circle, tri, strike], { strokeDashoffset: 0 });
        window.gsap.to([tension, solve], { opacity: 1, duration: 0.24 });
        window.gsap.fromTo(insight, { strokeDashoffset: 160 }, { strokeDashoffset: 0, duration: 0.36, ease: "power2.out" });
        window.gsap.fromTo(qed,
          { scaleX: 0.45, scaleY: 1.55, y: -16 },
          { scaleX: 1.24, scaleY: 0.76, y: 2, duration: 0.16, delay: 0.18, ease: "power3.in", onComplete: () => {
            window.gsap.to(qed, { scaleX: 1, scaleY: 1, y: 0, duration: 0.38, ease: "elastic.out(1.2, 0.42)" });
          }}
        );
      }
    },
  };
})();
