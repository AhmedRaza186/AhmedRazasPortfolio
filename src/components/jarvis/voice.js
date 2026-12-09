// Jarvis's voice. Fixed lines and page notes are pre-recorded with Kokoro
// (public/assets/jarvis/<key>.mp3, listed in manifest.json); anything else,
// like AI answers, uses the best voice the browser has.

const BASE = '/assets/jarvis/';

export const normalize = (text) => String(text).replace(/\s+/g, ' ').trim();

// FNV-1a: a short, stable file name for a sentence (same function in scripts/jarvis-voice)
export const voiceKey = (text) => {
  let h = 0x811c9dc5;
  const s = normalize(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

let manifest;
const loadManifest = () =>
  (manifest ??= fetch(`${BASE}manifest.json`)
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({})));

const isUrdu = (text) => /[؀-ۿ]/.test(text);

// Prefer natural-sounding voices when the browser has them
const pickVoice = (lang) => {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  if (lang === 'ur') return voices.find((v) => v.lang.toLowerCase().startsWith('ur')) || null;
  const prefer = ['Microsoft Guy Online', 'Microsoft Ryan Online', 'Google UK English Male', 'Daniel', 'Google US English'];
  for (const name of prefer) {
    const v = voices.find((x) => x.name.includes(name));
    if (v) return v;
  }
  return voices.find((v) => v.lang === 'en-GB') || voices.find((v) => v.lang.startsWith('en')) || null;
};

export const hasUrduVoice = () => !!pickVoice('ur');

/*
  speak(text, { onProgress(0..1), onEnd(finished) }) -> { stop, pause, resume }
  onEnd(true) when it played to the end, onEnd(false) when stopped.
  With no voice for the language (e.g. Urdu on most devices) it stays silent
  but still reports progress, so captions can be read at speaking pace.
*/
export const speak = (text, { onProgress, onEnd } = {}) => {
  const say = normalize(text);
  let ended = false;
  let audio = null;
  let timer = 0;
  let paused = false;
  let clock = { start: 0, spent: 0 };

  const finish = (ok) => {
    if (ended) return;
    ended = true;
    clearInterval(timer);
    onEnd?.(ok);
  };

  // Progress by time when the engine gives no word positions
  const estimate = (seconds) => {
    clock = { start: performance.now(), spent: 0 };
    timer = setInterval(() => {
      if (paused) return;
      const t = clock.spent + (performance.now() - clock.start) / 1000;
      onProgress?.(Math.min(1, t / seconds));
    }, 80);
  };

  const synth = () => {
    if (ended) return;
    const lang = isUrdu(say) ? 'ur' : 'en';
    const voice = window.speechSynthesis ? pickVoice(lang) : null;
    const seconds = Math.max(1.2, say.length / 14);
    if (!voice && lang === 'ur') {
      // Silent: let the captions run for the time it would take to say it
      estimate(seconds);
      setTimeout(() => !paused && finish(true), seconds * 1000 + 300);
      return;
    }
    const u = new SpeechSynthesisUtterance(say);
    if (voice) u.voice = voice;
    u.rate = 1;
    u.pitch = 0.95;
    let gotBoundary = false;
    u.onboundary = (e) => {
      gotBoundary = true;
      onProgress?.(Math.min(1, (e.charIndex + (e.charLength || 0)) / say.length));
    };
    u.onstart = () => setTimeout(() => !gotBoundary && !ended && estimate(seconds), 400);
    u.onend = () => {
      onProgress?.(1);
      finish(true);
    };
    u.onerror = () => finish(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  loadManifest().then((m) => {
    if (ended) return;
    const key = voiceKey(say);
    if (!m[key]) return synth();
    audio = new Audio(`${BASE}${key}.mp3`);
    audio.ontimeupdate = () => onProgress?.(audio.currentTime / (audio.duration || m[key]));
    audio.onended = () => {
      onProgress?.(1);
      finish(true);
    };
    audio.onerror = () => {
      audio = null;
      synth();
    };
    audio.play().catch(() => {
      audio = null;
      synth();
    });
  });

  return {
    stop() {
      if (ended) return;
      if (audio) audio.pause();
      else window.speechSynthesis?.cancel();
      finish(false);
    },
    pause() {
      paused = true;
      clock.spent += (performance.now() - clock.start) / 1000;
      if (audio) audio.pause();
      else window.speechSynthesis?.pause();
    },
    resume() {
      paused = false;
      clock.start = performance.now();
      if (audio) audio.play().catch(() => {});
      else window.speechSynthesis?.resume();
    },
  };
};

// Voices load late in Chrome; touch the list early so pickVoice finds them
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => window.speechSynthesis.getVoices());
}
