class SoundEngine {
  constructor() {
    this.ctx = null;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.initialized = true;
    } catch {
      console.warn("Web Audio API not supported");
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // TV channel switch: short burst of band-passed white noise
  _noise(seconds, crackle = 0) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const n = Math.random() * 2 - 1;
      data[i] = crackle && Math.random() < crackle ? n * 2.5 : n;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    return src;
  }

  // Paper page turning: a swish that rises, then a soft flap as it lands
  playPageFlip(strength = 1) {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const t = this.ctx.currentTime;
    const swish = this._noise(0.42, 0.015);
    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.9;
    band.frequency.setValueAtTime(900, t);
    band.frequency.exponentialRampToValueAtTime(3800, t + 0.22);
    band.frequency.exponentialRampToValueAtTime(1400, t + 0.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11 * strength, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.03 * strength, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    swish.connect(band); band.connect(g); g.connect(this.ctx.destination);
    swish.start(t); swish.stop(t + 0.43);

    const flap = this._noise(0.09);
    const low = this.ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 520;
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t + 0.34);
    g2.gain.exponentialRampToValueAtTime(0.22 * strength, t + 0.355);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.43);
    flap.connect(low); low.connect(g2); g2.connect(this.ctx.destination);
    flap.start(t + 0.34); flap.stop(t + 0.44);
  }

  // A hard cover opening: a low creak of the spine and a soft thud
  playBookOpen() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const t = this.ctx.currentTime;
    const air = this._noise(0.7, 0.03);
    const low = this.ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.setValueAtTime(380, t);
    low.frequency.exponentialRampToValueAtTime(1500, t + 0.45);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    air.connect(low); low.connect(g); g.connect(this.ctx.destination);
    air.start(t); air.stop(t + 0.71);

    const osc = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, t + 0.62);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.8);
    g2.gain.setValueAtTime(0.0001, t + 0.62);
    g2.gain.exponentialRampToValueAtTime(0.35, t + 0.635);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.82);
    osc.connect(g2); g2.connect(this.ctx.destination);
    osc.start(t + 0.62); osc.stop(t + 0.84);
  }

  // A soft ringtone phrase: four bell-like notes
  playRing() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const t0 = this.ctx.currentTime;
    [784, 988, 1175, 988, 784, 988, 1175, 1568].forEach((f, i) => {
      const t = t0 + i * 0.13 + (i >= 4 ? 0.25 : 0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.34);
    });
  }

  playStatic() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const len = Math.floor(this.ctx.sampleRate * 0.35);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2400;
    band.Q.value = 0.7;
    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    src.connect(band); band.connect(gain); gain.connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.36);
  }

  // Soft thud for hovering on magnetic elements
  playHover() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    
    // Very quick low frequency envelope
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  // Delicate high-pitched ping for water ripples
  playPing() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.8);
  }

  // Filtered noise for page transition whoosh
  playWhoosh() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    
    const bufferSize = this.ctx.sampleRate * 0.5; // 0.5 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(100, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2000, this.ctx.currentTime + 0.25);
    filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.5);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.03, this.ctx.currentTime + 0.25);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    noise.start();
  }

  // Heavy, cinematic rumble sweep for door opening
  playDoorOpen() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(60, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 1.5);
    
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 0.2);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 1.5);

    // Noise layer for friction
    const bufferSize = this.ctx.sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(100, this.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(400, this.ctx.currentTime + 0.5);
    filter.frequency.linearRampToValueAtTime(50, this.ctx.currentTime + 1.5);
    
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0, this.ctx.currentTime);
    noiseGain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 0.3);
    noiseGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);
    
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    
    noise.start();
  }

  // Very faint, airy swoosh for light rays
  playLightRay() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    
    const bufferSize = this.ctx.sampleRate * 0.3; // 0.3 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2000, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(8000, this.ctx.currentTime + 0.15);
    filter.frequency.exponentialRampToValueAtTime(2000, this.ctx.currentTime + 0.3);
    filter.Q.value = 5;
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.015, this.ctx.currentTime + 0.15);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    noise.start();
  }

  // Intense klaxon alarm for Easter Egg trigger
  playAlarm() {
    if (!this.ctx || this.ctx.state === 'suspended') return;

    // Two oscillators for a dissonant, piercing alarm sound
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'square';
    
    // Klaxon siren sweep up and down
    osc1.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc1.frequency.linearRampToValueAtTime(800, this.ctx.currentTime + 0.3);
    osc1.frequency.linearRampToValueAtTime(400, this.ctx.currentTime + 0.6);
    
    osc2.frequency.setValueAtTime(410, this.ctx.currentTime); // Slight dissonance
    osc2.frequency.linearRampToValueAtTime(820, this.ctx.currentTime + 0.3);
    osc2.frequency.linearRampToValueAtTime(410, this.ctx.currentTime + 0.6);

    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + 0.05);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(this.ctx.currentTime + 0.6);
    osc2.stop(this.ctx.currentTime + 0.6);
  }

  // ---- Small UI sounds, same soft synth style as the rest ----
  _tone(freq, to, dur, vol, type = 'sine', delay = 0) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  _sweep(from, to, dur, vol) {
    const t = this.ctx.currentTime;
    const src = this._noise(dur);
    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 1.2;
    band.frequency.setValueAtTime(from, t);
    band.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(band); band.connect(g); g.connect(this.ctx.destination);
    src.start(t); src.stop(t + dur + 0.02);
  }

  _ok() { return this.ctx && this.ctx.state !== 'suspended'; }

  // Theme switch: a soft two-step click
  playSwitch() { if (!this._ok()) return; this._tone(1400, 900, 0.04, 0.05); this._tone(700, 500, 0.05, 0.04, 'sine', 0.05); }
  // Email sent: two rising bell notes
  playSuccess() { if (!this._ok()) return; this._tone(784, null, 0.3, 0.06, 'triangle'); this._tone(1175, null, 0.45, 0.06, 'triangle', 0.12); }
  // Email failed: two low falling notes
  playError() { if (!this._ok()) return; this._tone(330, 300, 0.18, 0.06, 'triangle'); this._tone(247, 220, 0.25, 0.06, 'triangle', 0.14); }
  // Copied: tiny high tick
  playTick() { if (!this._ok()) return; this._tone(2200, 1800, 0.03, 0.04); }
  // Dock tab: soft tap, a little brighter than hover
  playTap() { if (!this._ok()) return; this._tone(260, 90, 0.06, 0.05); }
  // New chat message: quick rising pop
  playPop() { if (!this._ok()) return; this._tone(520, 980, 0.08, 0.05); }
  // Modal open / close: short air sweep up / down
  playOpen() { if (!this._ok()) return; this._sweep(600, 2600, 0.18, 0.025); }
  playClose() { if (!this._ok()) return; this._sweep(2200, 500, 0.15, 0.02); }
  // TV channel button: dry mechanical knob click
  playKnob() { if (!this._ok()) return; this._tone(180, 70, 0.035, 0.12, 'square'); this._sweep(3000, 1500, 0.03, 0.03); }
  // Persona change: light swoosh with a soft ping on top
  playPersona() { if (!this._ok()) return; this._sweep(400, 3000, 0.35, 0.025); this._tone(880, 1320, 0.25, 0.035, 'sine', 0.12); }
}

export const soundEngine = new SoundEngine();
