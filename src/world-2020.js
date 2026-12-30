/**
 * Chapter 1: 2020 (COVID Lockdown) — 2 Animated Story Beats
 * Beat 0: 3x3 farewell video-call grid unfolds, 5/9 muted badges wobble, "Hey, you're on mute..."
 * Beat 1: Call dims into an online-college screen ("ONLINE UNTIL 2022")
 */
(function () {
  window.PORTFOLIO_WORLDS = window.PORTFOLIO_WORLDS || {};

  window.PORTFOLIO_WORLDS["2020"] = {
    mount(sceneEl, ch) {
      const tiles = [
        { label: "A. R.", muted: true },
        { label: "K. S.", muted: false },
        { label: "M. V.", muted: true },
        { label: "P. N.", muted: true },
        { label: "GIRIDHAR", muted: false, self: true },
        { label: "R. K.", muted: true },
        { label: "S. T.", muted: false },
        { label: "D. M.", muted: true },
        { label: "V. P.", muted: false },
      ];

      const tileSVGs = tiles.map((tile, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 44 + col * 282;
        const y = 70 + row * 158;
        const w = 266;
        const h = 144;
        const cx = x + w / 2;
        const cy = y + h / 2 - 4;

        const stroke = tile.self ? "#0047FF" : (tile.muted ? "rgba(10,10,10,0.10)" : "rgba(10,10,10,0.16)");
        const fill = tile.self ? "rgba(0,71,255,0.045)" : (tile.muted ? "rgba(10,10,10,0.02)" : "#FFFFFF");

        const badge = tile.muted
          ? '<g class="w20-mute-badge" transform-origin="' + (x + w - 22) + ' ' + (y + 22) + '">' +
            '<circle cx="' + (x + w - 22) + '" cy="' + (y + 22) + '" r="12" fill="rgba(225,6,0,0.10)"/>' +
            '<path d="M ' + (x + w - 27) + ' ' + (y + 17) + ' L ' + (x + w - 17) + ' ' + (y + 27) + '" stroke="#E10600" stroke-width="2" stroke-linecap="round"/>' +
            '<rect x="' + (x + w - 24.5) + '" y="' + (y + 15) + '" width="5" height="10" rx="2.5" fill="none" stroke="#E10600" stroke-width="1.4"/>' +
            '</g>'
          : '<g>' +
            '<rect x="' + (x + w - 30) + '" y="' + (y + 18) + '" width="3" height="10" rx="1.5" fill="#0047FF"/>' +
            '<rect x="' + (x + w - 24) + '" y="' + (y + 12) + '" width="3" height="18" rx="1.5" fill="#0047FF"/>' +
            '<rect x="' + (x + w - 18) + '" y="' + (y + 20) + '" width="3" height="8" rx="1.5" fill="#0047FF"/>' +
            '</g>';

        return [
          '<g class="w20-tile" transform-origin="' + cx + ' ' + (y + h / 2) + '">',
          '  <rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (tile.self ? "2" : "1") + '"/>',
          '  <circle cx="' + cx + '" cy="' + (cy - 12) + '" r="16" fill="' + (tile.self ? "rgba(0,71,255,0.14)" : "rgba(10,10,10,0.06)") + '"/>',
          '  <path d="M ' + (cx - 26) + ' ' + (cy + 26) + ' Q ' + cx + ' ' + (cy + 4) + ' ' + (cx + 26) + ' ' + (cy + 26) + '" fill="' + (tile.self ? "rgba(0,71,255,0.14)" : "rgba(10,10,10,0.06)") + '"/>',
          badge,
          '  <text x="' + (x + 14) + '" y="' + (y + h - 14) + '" font-family="JetBrains Mono, monospace" font-size="10.5" fill="' + (tile.self ? "#0047FF" : "rgba(10,10,10,0.46)") + '">' + tile.label + (tile.muted ? " · MUTED" : "") + '</text>',
          '</g>',
        ].join("\n");
      });

      sceneEl.innerHTML = [
        '<div class="scene-chapter-tag"><span class="dot red"></span><span>' + ch.year + ' · LOCKDOWN</span></div>',
        '<svg class="scene-svg w20-svg" viewBox="0 0 920 600" preserveAspectRatio="xMidYMid meet" fill="none">',
        '  <g class="w20-frame" transform-origin="460 300">',
        '    <rect x="0" y="0" width="920" height="600" fill="#FFFFFF"/>',
        '    <text x="748" y="34" font-family="JetBrains Mono, monospace" font-size="10.5" fill="rgba(10,10,10,0.42)">5/9 MUTED · 00:42:18</text>',
        '    <g class="w20-grid">' + tileSVGs.join("\n") + '</g>',
        '    <g class="w20-toast" transform-origin="736 558">',
        '      <rect x="606" y="538" width="266" height="38" rx="19" fill="#0A0A0A"/>',
        '      <circle cx="628" cy="557" r="4" fill="#E10600"/>',
        '      <text x="642" y="561" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#FFFFFF">"Hey, you&#39;re on mute..."</text>',
        '    </g>',
        '    <!-- Beat 1 overlay: Online college 2020 -> 2022 -->',
        '    <g class="w20-online-overlay" opacity="0">',
        '      <rect x="200" y="210" width="520" height="164" rx="18" fill="rgba(255,255,255,0.94)" stroke="#0047FF" stroke-width="1.6"/>',
        '      <text x="460" y="254" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1.8" fill="#0047FF">COLLEGE STARTED · REMOTE MODE</text>',
        '      <text x="460" y="314" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="44" font-weight="600" fill="#0A0A0A">2020 → 2022</text>',
        '      <text x="460" y="348" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" fill="rgba(10,10,10,0.48)">TWO YEARS OF LECTURES BEHIND A SCREEN</text>',
        '    </g>',
        '  </g>',
        '</svg>',
      ].join("\n");
    },

    buildTimeline(tl, sceneEl, t) {
      const frame = sceneEl.querySelector(".w20-frame");
      const tiles = sceneEl.querySelectorAll(".w20-tile");
      tl.fromTo(sceneEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, t - 0.48)
        .fromTo(frame, { scale: 0.90, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: "power3.out" }, t - 0.46)
        .fromTo(tiles, { scale: 0.80, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.24, stagger: 0.015, ease: "back.out(1.4)" }, t - 0.44);

      tl.to(frame, { scale: 0.90, opacity: 0, duration: 0.30, ease: "power3.in" }, t + 0.18)
        .to(sceneEl, { autoAlpha: 0, duration: 0.06 }, t + 0.48);
    },

    onBeat(beatIdx, sceneEl, ch, helpers) {
      const grid = sceneEl.querySelector(".w20-grid");
      const toast = sceneEl.querySelector(".w20-toast");
      const online = sceneEl.querySelector(".w20-online-overlay");
      const mutes = sceneEl.querySelectorAll(".w20-mute-badge");

      const positions = [
        { left: "34px", bottom: "26px" },
        { left: "50%", bottom: "28px", transform: "translateX(-50%)" },
      ];
      helpers.setStoryCaption(sceneEl, ch, beatIdx, positions[beatIdx] || positions[0], () => helpers.advance());

      if (!window.gsap) return;
      if (beatIdx === 0) {
        window.gsap.to(grid, { opacity: 1, duration: 0.3 });
        window.gsap.to(toast, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.8)" });
        window.gsap.to(online, { opacity: 0, scale: 0.94, duration: 0.25 });
        window.gsap.fromTo(mutes, { rotation: -14 }, { rotation: 0, duration: 0.52, stagger: 0.05, ease: "elastic.out(1.2, 0.4)" });
      } else {
        window.gsap.to(grid, { opacity: 0.26, duration: 0.35 });
        window.gsap.to(toast, { opacity: 0, duration: 0.22 });
        window.gsap.fromTo(online, { opacity: 0, scale: 0.92, y: 12 }, { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: "back.out(1.5)" });
      }
    },
  };
})();
