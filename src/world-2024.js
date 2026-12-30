/**
 * Chapter 3: 2024 (Mar - Sep 2024) — 3 Animated Story Beats
 * Beat 0: Offer letter tears physically down the jagged red fault line ("fell through")
 * Beat 1: Modular blocks drop in with squash & stretch (GenAI Apps + Ongil Mar-Sep 2024)
 * Beat 2: Blocks lock into one glowing blue conviction ("tiny, fast teams")
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};

  window.PORTFOLIO_WORLDS["2024"] = {
    mount(sceneEl, ch) {
      sceneEl.innerHTML = [
        '<div class="scene-chapter-tag"><span class="dot red"></span><span>' + ch.year + ' · INFLECTION</span></div>',
        '<svg class="scene-svg w24-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
        '  <g class="w24-stage" transform-origin="460 300">',
        '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
        '    <!-- Left Torn Half -->',
        '    <g class="w24-half-left" transform-origin="300 280">',
        '      <path d="M 140 62 L 456 62 L 444 142 L 466 222 L 442 302 L 464 382 L 446 462 L 458 518 L 140 518 Q 124 518 124 502 L 124 78 Q 124 62 140 62 Z" fill="#FFFFFF" stroke="rgba(10,10,10,0.14)" stroke-width="1.4"/>',
        '      <text x="156" y="106" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1.4" fill="rgba(10,10,10,0.44)">NEWS CORP // FULL-TIME OFFER</text>',
        '      <rect x="156" y="134" width="212" height="9" rx="3" fill="rgba(10,10,10,0.78)"/>',
        '      <rect x="156" y="158" width="234" height="5.5" rx="2" fill="rgba(10,10,10,0.16)"/>',
        '      <rect x="156" y="172" width="198" height="5.5" rx="2" fill="rgba(10,10,10,0.16)"/>',
        '    </g>',
        '    <!-- Right Torn Half -->',
        '    <g class="w24-half-right" transform-origin="620 280">',
        '      <path d="M 462 62 L 778 62 Q 794 62 794 78 L 794 502 Q 794 518 778 518 L 464 518 L 452 462 L 470 382 L 448 302 L 472 222 L 450 142 Z" fill="#FFFFFF" stroke="rgba(10,10,10,0.14)" stroke-width="1.4"/>',
        '      <text x="668" y="106" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#E10600">WITHDRAWN</text>',
        '      <rect x="500" y="134" width="224" height="9" rx="3" fill="rgba(10,10,10,0.22)"/>',
        '      <rect x="500" y="158" width="204" height="5.5" rx="2" fill="rgba(10,10,10,0.12)"/>',
        '      <rect x="500" y="172" width="232" height="5.5" rx="2" fill="rgba(10,10,10,0.12)"/>',
        '    </g>',
        '    <!-- Red Fault Line -->',
        '    <path class="w24-seam" d="M 459 48 L 447 142 L 469 222 L 445 302 L 467 382 L 449 462 L 461 532" stroke="#E10600" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="520" stroke-dashoffset="0"/>',
        '',
        '    <!-- Rebuilding Modular Blocks -->',
        '    <g class="w24-blocks" opacity="0">',
        '      <g class="w24-block" transform-origin="348 386">',
        '        <rect x="242" y="352" width="212" height="68" rx="12" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.6"/>',
        '        <text x="262" y="378" font-family="JetBrains Mono, monospace" font-size="10" fill="rgba(10,10,10,0.46)">01 · FROM SCRATCH</text>',
        '        <text x="262" y="402" font-family="Inter Tight, sans-serif" font-size="17" font-weight="600" fill="#0A0A0A">GenAI Apps</text>',
        '      </g>',
        '      <g class="w24-block" transform-origin="572 386">',
        '        <rect x="466" y="352" width="212" height="68" rx="12" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.6"/>',
        '        <text x="486" y="378" font-family="JetBrains Mono, monospace" font-size="10" fill="rgba(10,10,10,0.46)">02 · MAR – SEP 2024</text>',
        '        <text x="486" y="402" font-family="Inter Tight, sans-serif" font-size="17" font-weight="600" fill="#0A0A0A">Ongil.ai · PhDs</text>',
        '      </g>',
        '      <g class="w24-block w24-conviction" transform-origin="460 302">',
        '        <rect x="242" y="268" width="436" height="68" rx="12" fill="#0047FF"/>',
        '        <text x="460" y="295" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.4" fill="rgba(255,255,255,0.78)">CONVICTION</text>',
        '        <text x="460" y="320" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="20" font-weight="600" fill="#FFFFFF">Tiny, Fast Teams Shipping Real Products</text>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>',
      ].join("\n");
    },

    buildTimeline(tl, sceneEl, t) {
      const stage = sceneEl.querySelector(".w24-stage");
      tl.fromTo(sceneEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, t - 0.48)
        .fromTo(stage, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: "power3.out" }, t - 0.44);
      tl.to(stage, { scale: 0.92, opacity: 0, duration: 0.30, ease: "power3.in" }, t + 0.18)
        .to(sceneEl, { autoAlpha: 0, duration: 0.06 }, t + 0.48);
    },

    onBeat(beatIdx, sceneEl, ch, helpers) {
      const left = sceneEl.querySelector(".w24-half-left");
      const right = sceneEl.querySelector(".w24-half-right");
      const seam = sceneEl.querySelector(".w24-seam");
      const blocksWrap = sceneEl.querySelector(".w24-blocks");
      const blocks = sceneEl.querySelectorAll(".w24-block");
      const conv = sceneEl.querySelector(".w24-conviction");

      const positions = [
        { left: "50%", bottom: "26px", transform: "translateX(-50%)" },
        { left: "36px", bottom: "26px" },
        { right: "36px", bottom: "26px" },
      ];
      helpers.setStoryCaption(sceneEl, ch, beatIdx, positions[beatIdx] || positions[0], () => helpers.advance());

      if (!window.gsap) return;
      if (beatIdx === 0) {
        window.gsap.to(blocksWrap, { opacity: 0, duration: 0.2 });
        window.gsap.fromTo(seam, { strokeDashoffset: 520, opacity: 1 }, { strokeDashoffset: 0, duration: 0.46, ease: "power2.inOut" });
        window.gsap.fromTo(left, { x: 0, rotation: 0 }, { x: -46, rotation: -4.8, duration: 0.52, delay: 0.16, ease: "power3.out" });
        window.gsap.fromTo(right, { x: 0, rotation: 0 }, { x: 46, rotation: 4.8, duration: 0.52, delay: 0.16, ease: "power3.out" });
      } else if (beatIdx === 1) {
        window.gsap.set(left, { x: -46, rotation: -4.8 });
        window.gsap.set(right, { x: 46, rotation: 4.8 });
        window.gsap.to(blocksWrap, { opacity: 1, duration: 0.18 });
        window.gsap.set(conv, { opacity: 0.15 });
        window.gsap.fromTo([blocks[0], blocks[1]],
          { y: -32, scaleX: 1.12, scaleY: 0.80, opacity: 0 },
          { y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.46, stagger: 0.09, ease: "elastic.out(1.15, 0.48)" }
        );
      } else {
        window.gsap.to(blocksWrap, { opacity: 1, duration: 0.15 });
        window.gsap.set([blocks[0], blocks[1]], { opacity: 1, y: 0, scale: 1 });
        window.gsap.fromTo(conv,
          { y: -24, scaleX: 1.14, scaleY: 0.78, opacity: 0 },
          { y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.52, ease: "elastic.out(1.15, 0.46)" }
        );
      }
    },
  };
})();
