/**
 * Chapter 4: CarbonMarketsHQ (Oct 2024 - Jan 2025) — 2 Animated Story Beats
 * Beat 0: Geometric map of India draws & 4 regional hubs pop in
 * Beat 1: Luminous blue Bezier carbon-credit + AI data workflows surge across all hubs
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};

  window.PORTFOLIO_WORLDS.carbon = {
    mount(sceneEl, ch) {
      sceneEl.innerHTML = [
        '<div class="scene-chapter-tag"><span class="dot"></span><span>' + ch.year + ' · CARBONMARKETSHQ</span></div>',
        '<svg class="scene-svg wcb-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
        '  <g class="wcb-stage" transform-origin="460 300">',
        '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
        '    <line x1="0" y1="300" x2="920" y2="300" stroke="rgba(10,10,10,0.05)" stroke-dasharray="5 5"/>',
        '    <line x1="510" y1="0" x2="510" y2="600" stroke="rgba(10,10,10,0.05)" stroke-dasharray="5 5"/>',
        '',
        '    <!-- Large Centred-Right Geometric India Map -->',
        '    <g class="wcb-map" transform-origin="510 300">',
        '      <path class="wcb-india" d="M 496 46 L 548 68 L 574 118 L 638 142 L 698 162 L 672 216 L 626 232 L 606 296 L 564 372 L 528 460 L 498 522 L 472 460 L 442 378 L 402 314 L 380 248 L 342 220 L 364 176 L 422 154 L 452 100 Z" fill="rgba(10,10,10,0.024)" stroke="#0A0A0A" stroke-width="2" stroke-linejoin="round" stroke-dasharray="1600" stroke-dashoffset="0"/>',
        '      <!-- Curved Bezier Credit-Flow Arcs -->',
        '      <path class="wcb-arc" d="M 494 138 Q 424 190 406 268" stroke="#0047FF" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="260" stroke-dashoffset="0"/>',
        '      <path class="wcb-arc" d="M 406 268 Q 490 304 502 430" stroke="#0047FF" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="290" stroke-dashoffset="0"/>',
        '      <path class="wcb-arc" d="M 494 138 Q 588 160 636 214" stroke="#0047FF" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="260" stroke-dashoffset="0"/>',
        '      <path class="wcb-arc" d="M 636 214 Q 584 338 502 430" stroke="#0047FF" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="310" stroke-dashoffset="0"/>',
        '      <path class="wcb-arc-dashed" d="M 406 268 Q 522 242 636 214" stroke="rgba(10,10,10,0.24)" stroke-width="1.4" stroke-dasharray="5 5"/>',
        '',
        '      <g class="wcb-node" transform-origin="494 138">',
        '        <circle cx="494" cy="138" r="15" fill="rgba(0,71,255,0.10)"/>',
        '        <circle cx="494" cy="138" r="6" fill="#0047FF"/>',
        '        <text x="516" y="126" font-family="JetBrains Mono, monospace" font-size="11" fill="#0A0A0A">NORTH</text>',
        '      </g>',
        '      <g class="wcb-node" transform-origin="406 268">',
        '        <circle cx="406" cy="268" r="15" fill="rgba(0,71,255,0.10)"/>',
        '        <circle cx="406" cy="268" r="6" fill="#0047FF"/>',
        '        <text x="272" y="272" font-family="JetBrains Mono, monospace" font-size="11" fill="#0A0A0A">WEST</text>',
        '      </g>',
        '      <g class="wcb-node" transform-origin="636 214">',
        '        <circle cx="636" cy="214" r="14" fill="rgba(10,10,10,0.06)"/>',
        '        <circle cx="636" cy="214" r="6" fill="#0A0A0A"/>',
        '        <text x="684" y="218" font-family="JetBrains Mono, monospace" font-size="11" fill="rgba(10,10,10,0.68)">EAST</text>',
        '      </g>',
        '      <g class="wcb-node" transform-origin="502 430">',
        '        <circle cx="502" cy="430" r="15" fill="rgba(0,71,255,0.12)"/>',
        '        <circle cx="502" cy="430" r="6.5" fill="#0047FF"/>',
        '        <text x="556" y="434" font-family="JetBrains Mono, monospace" font-size="11" fill="#0A0A0A">SOUTH</text>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>',
      ].join("\n");
    },

    buildTimeline(tl, sceneEl, t) {
      const map = sceneEl.querySelector(".wcb-map");
      tl.fromTo(sceneEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, t - 0.48)
        .fromTo(map, { scale: 0.90, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: "power3.out" }, t - 0.44);
      tl.to(map, { scale: 0.88, opacity: 0, duration: 0.30, ease: "power3.in" }, t + 0.18)
        .to(sceneEl, { autoAlpha: 0, duration: 0.06 }, t + 0.48);
    },

    onBeat(beatIdx, sceneEl, ch, helpers) {
      const india = sceneEl.querySelector(".wcb-india");
      const nodes = sceneEl.querySelectorAll(".wcb-node");
      const arcs = sceneEl.querySelectorAll(".wcb-arc");

      const positions = [
        { left: "34px", top: "76px" },
        { left: "34px", bottom: "30px" },
      ];
      helpers.setStoryCaption(sceneEl, ch, beatIdx, positions[beatIdx] || positions[0], () => helpers.advance());

      if (!window.gsap) return;
      if (beatIdx === 0) {
        window.gsap.fromTo(india, { strokeDashoffset: 1600 }, { strokeDashoffset: 0, duration: 0.72, ease: "power2.inOut" });
        window.gsap.fromTo(nodes, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.36, stagger: 0.07, delay: 0.2, ease: "back.out(1.8)" });
        window.gsap.to(arcs, { opacity: 0.16, duration: 0.25 });
      } else {
        window.gsap.set(india, { strokeDashoffset: 0 });
        window.gsap.set(nodes, { scale: 1, opacity: 1 });
        window.gsap.to(arcs, { opacity: 1, duration: 0.15 });
        window.gsap.fromTo(arcs, { strokeDashoffset: 310 }, { strokeDashoffset: 0, duration: 0.65, stagger: 0.08, ease: "power2.out" });
      }
    },
  };
})();
