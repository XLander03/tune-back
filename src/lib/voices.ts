import type { Feel } from "./haptics.ts";

/**
 * The site's sounds, made on the spot rather than loaded. Each one is a little noise
 * (the click of the mechanism) over a short falling tone (the weight of the thing).
 */
interface Desk {
  ctx: BaseAudioContext;
  out: AudioNode;
}

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseBuffer(ctx: BaseAudioContext) {
  let buffer = noises.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noises.set(ctx, buffer);
  }
  return buffer;
}

/** A gain that jumps to `level` at `t` and dies away over `length` seconds. */
function fade({ ctx, out }: Desk, t: number, level: number, length: number) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  gain.connect(out);
  return gain;
}

function click(desk: Desk, t: number, pitch: number, level: number, length: number) {
  const source = desk.ctx.createBufferSource();
  source.buffer = noiseBuffer(desk.ctx);
  const filter = desk.ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = pitch;
  filter.Q.value = 1.4;
  source.connect(filter).connect(fade(desk, t, level, length));
  source.start(t, Math.random() * 0.5, length + 0.02);
}

function tone(desk: Desk, t: number, from: number, to: number, level: number, length: number, type: OscillatorType = "sine") {
  const osc = desk.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  osc.connect(fade(desk, t, level, length));
  osc.start(t);
  osc.stop(t + length + 0.02);
}

/** Tape whirring backwards: up to speed, along, and slowing to a halt. */
function tape(desk: Desk, t: number, length: number) {
  const { ctx, out } = desk;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.6, t + 0.25);
  gain.gain.setValueAtTime(0.6, t + length * 0.8);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  gain.connect(out);

  const hiss = ctx.createBufferSource();
  hiss.buffer = noiseBuffer(ctx);
  hiss.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 3;
  const squeal = ctx.createOscillator();
  squeal.type = "triangle";
  const squealGain = ctx.createGain();
  squealGain.gain.value = 0.35;
  for (const [speed, slow, fast] of [
    [filter.frequency, 500, 2600],
    [squeal.frequency, 160, 940],
  ] as const) {
    speed.setValueAtTime(slow, t);
    speed.exponentialRampToValueAtTime(fast, t + length * 0.45);
    speed.exponentialRampToValueAtTime(slow, t + length);
  }
  // The flutter of the reels going round
  const flutter = ctx.createOscillator();
  flutter.frequency.setValueAtTime(9, t);
  flutter.frequency.linearRampToValueAtTime(26, t + length * 0.45);
  flutter.frequency.linearRampToValueAtTime(7, t + length);
  const depth = ctx.createGain();
  depth.gain.value = 0.45;
  const wobble = ctx.createGain();
  wobble.gain.value = 0.6;
  flutter.connect(depth).connect(wobble.gain);

  hiss.connect(filter).connect(wobble);
  squeal.connect(squealGain).connect(wobble);
  wobble.connect(gain);
  for (const node of [hiss, squeal, flutter]) {
    node.start(t);
    node.stop(t + length);
  }
}

/** As long as the rewind animation in player/stage.ts. */
const REWIND_SECONDS = 2.36;

export const VOICES: Record<Feel, (desk: Desk, t: number) => void> = {
  tick: (d, t) => click(d, t, 3600, 0.9, 0.022),
  press: (d, t) => {
    click(d, t, 2400, 0.5, 0.022);
    tone(d, t, 260, 150, 0.22, 0.05);
  },
  detent: (d, t) => {
    click(d, t, 1700, 0.8, 0.03);
    tone(d, t, 210, 95, 0.42, 0.085);
  },
  stop: (d, t) => {
    click(d, t, 700, 0.7, 0.04);
    tone(d, t, 120, 55, 0.6, 0.13);
  },
  rewind: (d, t) => tape(d, t, REWIND_SECONDS),
  clunk: (d, t) => {
    click(d, t, 900, 0.7, 0.05);
    tone(d, t, 150, 60, 0.55, 0.16);
  },
  psst: (d, t) => {
    click(d, t, 6200, 0.4, 0.09);
    click(d, t + 0.13, 5200, 0.45, 0.2);
  },
  drop: (d, t) => {
    tone(d, t, 1150, 240, 0.16, 0.24, "triangle");
    tone(d, t + 0.24, 190, 80, 0.45, 0.14);
  },
  free: (d, t) => {
    for (const [at, pitch] of [
      [0, 2600],
      [0.045, 3400],
      [0.09, 2100],
    ])
      click(d, t + at, pitch, 0.55, 0.05);
    tone(d, t + 0.08, 240, 760, 0.18, 0.2, "triangle");
  },
};

const NOTES = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];

/** A web strand. `height` runs from 0 (bottom of the screen, low note) to 1 (top, high note). */
export function pluck(desk: Desk, t: number, height: number) {
  const note = NOTES[Math.max(0, Math.min(NOTES.length - 1, Math.floor(height * NOTES.length)))];
  tone(desk, t, note, note, 0.2, 0.7, "triangle");
}
