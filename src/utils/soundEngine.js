// UI sounds: short Mixkit clips (Mixkit Free License), trimmed and peak-normalised
// into public/assets/sfx/. Loaded once when sound is switched on, then played
// through Web Audio so they start instantly and can overlap.
const BASE = '/assets/sfx/';

// key -> default gain (kept low on purpose: the site should sound quiet and precise)
const SOUNDS = {
  hover: 0.1, whoosh: 0.3, enter: 0.3, ping: 0.3, light: 0.12, static: 0.25,
  flip: 0.45, book: 0.45, ring: 0.35, alarm: 0.35,
  switch: 0.45, success: 0.35, error: 0.35, tick: 0.45, tap: 0.3, pop: 0.3,
  open: 0.2, close: 0.25, knob: 0.4, persona: 0.3,
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.out = null;
    this.buffers = {};
    this.loading = null;
    this.last = {};
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.9;
      this.out.connect(this.ctx.destination);
      this.initialized = true;
      this.load();
    } catch {
      console.warn('Web Audio API not supported');
    }
  }

  load() {
    if (this.loading) return this.loading;
    this.loading = Promise.all(Object.keys(SOUNDS).map(async (k) => {
      try {
        const res = await fetch(`${BASE}${k}.mp3`);
        const data = await res.arrayBuffer();
        this.buffers[k] = await new Promise((ok, bad) => this.ctx.decodeAudioData(data, ok, bad));
      } catch { /* a missing sound just stays silent */ }
    }));
    return this.loading;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  /** Play a sound by key. gain multiplies the default; rate shifts pitch; gap (ms) throttles repeats. */
  play(key, { gain = 1, rate = 1, gap = 40 } = {}) {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const buf = this.buffers[key];
    if (!buf) return;
    const now = performance.now();
    if (now - (this.last[key] || 0) < gap) return;
    this.last[key] = now;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = (SOUNDS[key] ?? 0.3) * gain;
    src.connect(g);
    g.connect(this.out);
    src.start();
  }

  // Existing names, so every caller keeps working.
  playHover() { this.play('hover', { gap: 90, rate: 0.95 + Math.random() * 0.1 }); }
  playWhoosh() { this.play('whoosh'); }
  playDoorOpen() { this.play('enter'); }
  playPing() { this.play('ping'); }
  playLightRay() { this.play('light', { gap: 400 }); }
  playStatic() { this.play('static', { gap: 120 }); }
  playPageFlip(strength = 1) { this.play('flip', { gain: strength, rate: 0.94 + Math.random() * 0.12, gap: 60 }); }
  playBookOpen() { this.play('book'); }
  playRing() { this.play('ring'); }
  playAlarm() { this.play('alarm'); }

  // New
  playSwitch() { this.play('switch'); }
  playSuccess() { this.play('success'); }
  playError() { this.play('error', { rate: 0.75 }); }
  playTick() { this.play('tick'); }
  playTap() { this.play('tap', { gap: 60 }); }
  playPop() { this.play('pop', { gap: 150 }); }
  playOpen() { this.play('open', { gap: 150 }); }
  playClose() { this.play('close', { gap: 150 }); }
  playKnob() { this.play('knob', { gap: 60 }); }
  playPersona() { this.play('persona', { gap: 300 }); }
}

export const soundEngine = new SoundEngine();
