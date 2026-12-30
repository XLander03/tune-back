/** Optional plucked-string sounds for the web. Off until the visitor turns them on. */
const NOTES = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];

export function createSound() {
  let audio = null;
  let on = false;
  return {
    get on() { return on; },
    toggle() {
      on = !on;
      if (on) {
        audio ??= new AudioContext();
        audio.resume();
        this.pluck(0.6);
      }
      return on;
    },
    /** height runs from 0 (bottom of the screen, low note) to 1 (top, high note). */
    pluck(height) {
      if (!on) return;
      const t = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.value = NOTES[Math.max(0, Math.min(NOTES.length - 1, Math.floor(height * NOTES.length)))];
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.72);
    },
  };
}
