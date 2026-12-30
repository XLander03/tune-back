/**
 * Generated album covers, shown while story.opening.photos[n].src is null.
 * Drawn from a seed, so each cover is always the same picture.
 */
type Rand = () => number;

function seeded(seed: number): Rand {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const BLUE = "#0047FF";
const INK = "#0A0A0A";

function pulseRecord(rand: Rand) {
  let out = "";
  for (let ring = 0; ring < 17; ring++) {
    const base = 30 + ring * 6.6;
    const amp = 0.6 + 5.4 * Math.exp(-(((ring - 9) / 3.6) ** 2));
    const lobes = 3 + Math.floor(rand() * 6);
    const phase = rand() * Math.PI * 2;
    let d = "";
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r = base + amp * Math.sin(a * lobes + phase) * Math.cos(a * 2 - phase);
      d += `${(i ? "L" : "M") + (150 + Math.cos(a) * r).toFixed(1)} ${(150 + Math.sin(a) * r).toFixed(1)}`;
    }
    const lit = ring === 9;
    out += `<path d="${d}Z" stroke="${lit ? BLUE : INK}" stroke-width="${lit ? 2 : 0.9}" opacity="${lit ? 1 : 0.5}"/>`;
  }
  return `<rect width="300" height="300" fill="#F7F7F5"/><g class="cover-spin">${out}</g><circle cx="150" cy="150" r="15" fill="${BLUE}"/><circle cx="150" cy="150" r="3.5" fill="#fff"/>`;
}

function halftoneTide(rand: Rand) {
  const tilt = 0.6 + rand() * 0.5;
  let out = "";
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const wave = Math.sin(x * 0.42 + y * tilt * 0.34) + Math.cos(y * 0.5 - x * 0.2);
      const r = 1.2 + ((wave + 2) / 4) * 7.2;
      out += `<circle cx="${22 + x * 17}" cy="${22 + y * 17}" r="${r.toFixed(1)}" fill="#fff"/>`;
    }
  }
  return `<rect width="300" height="300" fill="${BLUE}"/>${out}`;
}

function constellation(rand: Rand) {
  const pts = Array.from({ length: 34 }, () => [30 + rand() * 240, 30 + rand() * 240] as const);
  let out = "";
  pts.forEach((a, i) => {
    pts.slice(i + 1).forEach((b) => {
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (dist < 62) {
        out += `<path d="M${a.map((n) => n.toFixed(1)).join(" ")}L${b.map((n) => n.toFixed(1)).join(" ")}" stroke="#fff" stroke-width=".9" opacity="${(1 - dist / 80).toFixed(2)}"/>`;
      }
    });
    const hot = i % 8 === 0;
    out += `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${hot ? 5 : 2.2}" fill="${hot ? BLUE : "#fff"}"/>`;
  });
  return `<rect width="300" height="300" fill="${INK}"/>${out}`;
}

const DESIGNS = [pulseRecord, halftoneTide, constellation];

export function coverArt(index: number) {
  const draw = DESIGNS[index % DESIGNS.length];
  return `<svg class="cover-art" viewBox="0 0 300 300" fill="none" aria-hidden="true">${draw(seeded(index * 97 + 41))}</svg>`;
}
