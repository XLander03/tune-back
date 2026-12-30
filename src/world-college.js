/**
 * Chapter 2: College (2020 - 2024) — 5 Animated Story Beats Inside One Evolving World
 * Beat 0: Coding syntax frustration (red language tags)
 * Beat 1: Competitive programming judge flips WRONG ANSWER (red head-shake) -> ACCEPTED (blue)
 * Beat 2: Code unravels along curved arcs into model architecture & debugging nodes
 * Beat 3: Ongil.ai (neuroscience PhDs) + News Corp (prod ML as ChatGPT landed)
 * Beat 4: Distils into the key realisation: CODING = TOOL -> REAL PROBLEMS -> STARTUPS
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};

  window.PORTFOLIO_WORLDS.college = {
    mount(sceneEl, ch) {
      sceneEl.innerHTML = [
        '<div class="scene-chapter-tag"><span class="dot"></span><span>' + ch.year + ' · ' + ch.shortLabel + '</span></div>',
        '<svg class="scene-svg wc-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
        '  <g class="wc-stage" transform-origin="460 300">',
        '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
        '',
        '    <!-- Top Band: Code Editor + Judge Verdict -->',
        '    <g class="wc-top-band">',
        '      <rect x="44" y="64" width="832" height="174" rx="16" fill="rgba(10,10,10,0.02)" stroke="rgba(10,10,10,0.10)" stroke-width="1.2"/>',
        '      <text x="68" y="92" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.4" fill="rgba(10,10,10,0.42)">CAMPUS // 2020–2024 · FROM SYNTAX TO SYSTEMS</text>',
        '      <!-- Beat 0: Language friction tags -->',
        '      <g class="wc-lang-tags">',
        '        <rect x="68" y="108" width="66" height="24" rx="6" fill="rgba(225,6,0,0.08)" stroke="rgba(225,6,0,0.32)"/>',
        '        <text x="101" y="124" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#E10600">C++ ??</text>',
        '        <rect x="144" y="108" width="72" height="24" rx="6" fill="rgba(225,6,0,0.08)" stroke="rgba(225,6,0,0.32)"/>',
        '        <text x="180" y="124" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#E10600">JAVA ??</text>',
        '        <rect x="226" y="108" width="88" height="24" rx="6" fill="rgba(225,6,0,0.08)" stroke="rgba(225,6,0,0.32)"/>',
        '        <text x="270" y="124" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#E10600">SYNTAX ??</text>',
        '      </g>',
        '      <!-- CP Code Snippet -->',
        '      <text x="68" y="162" font-family="JetBrains Mono, monospace" font-size="15.5" fill="#0A0A0A">for (int u : topo_order) dp[u] = min(dp[u], relax(u, v));</text>',
        '      <text x="68" y="190" font-family="JetBrains Mono, monospace" font-size="11.5" fill="rgba(10,10,10,0.46)">// competitive programming → then GenAI made syntax effortless</text>',
        '',
        '      <!-- Verdict Badge (Red WA -> Blue AC) -->',
        '      <g class="wc-verdict-wa" transform-origin="760 156">',
        '        <rect x="664" y="130" width="192" height="50" rx="12" fill="rgba(225,6,0,0.10)" stroke="#E10600" stroke-width="1.6"/>',
        '        <circle cx="686" cy="155" r="4.5" fill="#E10600"/>',
        '        <text x="700" y="160" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="#E10600">WRONG ANSWER</text>',
        '      </g>',
        '      <g class="wc-verdict-ac" transform-origin="760 156" opacity="0">',
        '        <rect x="664" y="130" width="192" height="50" rx="12" fill="rgba(0,71,255,0.09)" stroke="#0047FF" stroke-width="1.8"/>',
        '        <circle cx="686" cy="155" r="4.5" fill="#0047FF"/>',
        '        <text x="700" y="160" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="#0047FF">ACCEPTED</text>',
        '      </g>',
        '    </g>',
        '',
        '    <!-- Unravelling Arcs from Code into Models & Internships -->',
        '    <path class="wc-thread" d="M 240 238 C 240 278 210 282 210 318" stroke="#0047FF" stroke-width="2" stroke-dasharray="130" stroke-dashoffset="0"/>',
        '    <path class="wc-thread" d="M 520 238 C 520 282 680 272 680 318" stroke="rgba(10,10,10,0.24)" stroke-width="1.6" stroke-dasharray="280" stroke-dashoffset="0"/>',
        '',
        '    <!-- Bottom-Left: Ongil.ai Neural / Neuroscience Constellation -->',
        '    <g class="wc-ongil">',
        '      <text x="64" y="316" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.4" fill="rgba(10,10,10,0.46)">ONGIL.AI // PhDs × NEUROSCIENCE LENS</text>',
        '      <g stroke="rgba(10,10,10,0.14)" stroke-width="1.2">',
        '        <line x1="94" y1="370" x2="218" y2="348"/>',
        '        <line x1="94" y1="370" x2="218" y2="408"/>',
        '        <line x1="94" y1="452" x2="218" y2="408"/>',
        '        <line x1="94" y1="452" x2="218" y2="472"/>',
        '        <line x1="218" y1="348" x2="366" y2="386"/>',
        '        <line x1="218" y1="408" x2="366" y2="386"/>',
        '        <line x1="218" y1="408" x2="366" y2="454"/>',
        '        <line x1="218" y1="472" x2="366" y2="454"/>',
        '      </g>',
        '      <path class="wc-synapse" d="M 94 370 L 218 408 L 366 386" stroke="#0047FF" stroke-width="2.8" stroke-dasharray="360" stroke-dashoffset="0"/>',
        '      <circle cx="94" cy="370" r="8" fill="#FFFFFF" stroke="#0047FF" stroke-width="2.2"/>',
        '      <circle cx="94" cy="452" r="6" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.6"/>',
        '      <circle cx="218" cy="348" r="6" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.6"/>',
        '      <circle cx="218" cy="408" r="10" fill="#0047FF"/>',
        '      <circle cx="218" cy="472" r="6" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.6"/>',
        '      <circle cx="366" cy="386" r="8.5" fill="#0047FF"/>',
        '      <circle cx="366" cy="454" r="6" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.6"/>',
        '    </g>',
        '',
        '    <!-- Bottom-Right: News Corp Production ML + ChatGPT Wave -->',
        '    <g class="wc-newscorp">',
        '      <text x="488" y="316" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.4" fill="rgba(10,10,10,0.46)">NEWS CORP // DATA SCIENCE · PROD ML</text>',
        '      <line x1="488" y1="328" x2="862" y2="328" stroke="rgba(10,10,10,0.14)"/>',
        '      <rect x="488" y="342" width="112" height="6" rx="2" fill="rgba(10,10,10,0.75)"/>',
        '      <rect x="488" y="356" width="98" height="4" rx="2" fill="rgba(10,10,10,0.18)"/>',
        '      <rect x="620" y="342" width="112" height="6" rx="2" fill="rgba(10,10,10,0.75)"/>',
        '      <rect x="620" y="356" width="102" height="4" rx="2" fill="rgba(10,10,10,0.18)"/>',
        '      <rect x="752" y="342" width="96" height="6" rx="2" fill="rgba(10,10,10,0.75)"/>',
        '      <path class="wc-spark" d="M 488 474 L 542 462 L 596 468 L 650 434 L 704 442 L 758 408 L 812 414 L 860 388" stroke="#0047FF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="460" stroke-dashoffset="0"/>',
        '      <circle cx="860" cy="388" r="5" fill="#0047FF"/>',
        '    </g>',
        '',
        '    <!-- Beat 4: Realisation Overlay Lens -->',
        '    <g class="wc-realisation" opacity="0" transform-origin="460 300">',
        '      <rect x="130" y="176" width="660" height="162" rx="18" fill="rgba(255,255,255,0.96)" stroke="#0047FF" stroke-width="1.8"/>',
        '      <text x="460" y="216" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1.6" fill="#0047FF">THE REALISATION</text>',
        '      <text x="460" y="264" text-anchor="middle" font-family="Inter Tight, sans-serif" font-size="28" font-weight="600" fill="#0A0A0A">Coding = Tool → Real Problems → Startups</text>',
        '      <text x="460" y="302" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" fill="rgba(10,10,10,0.48)">EARLY FOUNDING ENGINEER · ONE DAY SOMETHING OF MY OWN</text>',
        '    </g>',
        '  </g>',
        '</svg>',
      ].join("\n");
    },

    buildTimeline(tl, sceneEl, t) {
      const stage = sceneEl.querySelector(".wc-stage");
      tl.fromTo(sceneEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, t - 0.48)
        .fromTo(stage, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: "power3.out" }, t - 0.44);
      tl.to(stage, { scale: 1.04, opacity: 0, duration: 0.30, ease: "power3.in" }, t + 0.18)
        .to(sceneEl, { autoAlpha: 0, duration: 0.06 }, t + 0.48);
    },

    onBeat(beatIdx, sceneEl, ch, helpers) {
      const langs = sceneEl.querySelector(".wc-lang-tags");
      const wa = sceneEl.querySelector(".wc-verdict-wa");
      const ac = sceneEl.querySelector(".wc-verdict-ac");
      const threads = sceneEl.querySelectorAll(".wc-thread");
      const ongil = sceneEl.querySelector(".wc-ongil");
      const news = sceneEl.querySelector(".wc-newscorp");
      const synapse = sceneEl.querySelector(".wc-synapse");
      const spark = sceneEl.querySelector(".wc-spark");
      const real = sceneEl.querySelector(".wc-realisation");

      const positions = [
        { left: "36px", bottom: "30px" },
        { right: "36px", bottom: "30px" },
        { left: "50%", bottom: "26px", transform: "translateX(-50%)" },
        { left: "36px", bottom: "26px" },
        { left: "50%", bottom: "26px", transform: "translateX(-50%)" },
      ];
      helpers.setStoryCaption(sceneEl, ch, beatIdx, positions[beatIdx] || positions[0], () => helpers.advance());

      if (!window.gsap) return;
      window.gsap.to(real, { opacity: beatIdx === 4 ? 1 : 0, scale: beatIdx === 4 ? 1 : 0.94, duration: 0.32 });

      if (beatIdx === 0) {
        window.gsap.to(langs, { opacity: 1, y: 0, duration: 0.3 });
        window.gsap.set(wa, { opacity: 1, x: 0 });
        window.gsap.set(ac, { opacity: 0 });
        window.gsap.to([ongil, news, threads], { opacity: 0.14, duration: 0.28 });
      } else if (beatIdx === 1) {
        window.gsap.to(langs, { opacity: 0.25, duration: 0.25 });
        window.gsap.to([ongil, news, threads], { opacity: 0.22, duration: 0.25 });
        // Pixar head-shake red WA -> anticipation squash -> elastic flip to blue AC
        const tl = window.gsap.timeline();
        tl.set(wa, { opacity: 1, x: 0, scaleX: 1, scaleY: 1 })
          .set(ac, { opacity: 0, scaleX: 0.82, scaleY: 0.70 })
          .to(wa, { x: -7, duration: 0.055 })
          .to(wa, { x: 7, duration: 0.065 })
          .to(wa, { x: -4, duration: 0.055 })
          .to(wa, { x: 0, duration: 0.045 })
          .to(wa, { scaleX: 1.14, scaleY: 0.68, opacity: 0, duration: 0.13, ease: "power2.in" })
          .to(ac, { opacity: 1, scaleX: 1, scaleY: 1, duration: 0.42, ease: "elastic.out(1.2, 0.45)" }, "-=0.03");
      } else if (beatIdx === 2) {
        window.gsap.set(wa, { opacity: 0 });
        window.gsap.set(ac, { opacity: 1 });
        window.gsap.to(threads, { opacity: 1, duration: 0.2 });
        window.gsap.fromTo(threads, { strokeDashoffset: 280 }, { strokeDashoffset: 0, duration: 0.48, ease: "power2.out" });
        window.gsap.to(ongil, { opacity: 1, duration: 0.35 });
        window.gsap.fromTo(synapse, { strokeDashoffset: 360 }, { strokeDashoffset: 0, duration: 0.55, ease: "power2.out" });
        window.gsap.to(news, { opacity: 0.28, duration: 0.28 });
      } else if (beatIdx === 3) {
        window.gsap.set(wa, { opacity: 0 });
        window.gsap.set(ac, { opacity: 1 });
        window.gsap.to([ongil, news, threads], { opacity: 1, duration: 0.32 });
        window.gsap.fromTo(spark, { strokeDashoffset: 460 }, { strokeDashoffset: 0, duration: 0.56, ease: "power2.out" });
      } else {
        window.gsap.to([ongil, news, threads], { opacity: 0.2, duration: 0.3 });
      }
    },
  };
})();
