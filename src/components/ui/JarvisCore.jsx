import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { Map as MapIcon, Sparkles, Mic, MicOff, MessageCircle, X, Pause, Play, SkipBack, SkipForward, Square, Captions } from 'lucide-react';
import { usePersona } from '../../context/PersonaContext';
import { analyzeIntent } from '../jarvis/intents';
import { LINES, PAGE_NAMES, opening, nextPage, tourFor } from '../jarvis/lines';
import { speak, hasUrduVoice } from '../jarvis/voice';
import { JarvisOrb } from '../jarvis/JarvisOrb';

/*
  Jarvis: the voice guide. Works three ways:
  - buttons (tour, explain this section, pause/next/stop) in every browser
  - voice commands where the browser can listen (Chrome, Edge), in English or Urdu
  - anything that isn't a command goes to the AI and the answer is spoken
  What he says is captioned at the bottom of the screen, word by word.
*/

const API = import.meta.env.VITE_API_URL || '';
const SESSION_KEY = 'jarvis-session';
const PREFS_KEY = 'jarvis-prefs';
const WHATSAPP = 'https://wa.me/923320397145';
const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const readPrefs = () => {
  try {
    return { captions: true, lang: 'en', ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
  } catch {
    return { captions: true, lang: 'en' };
  }
};

// AI answers are written for the chat window; make them sound right out loud
const toSpeech = (md) =>
  md
    .split(/\n\s*\**Related:?\**/i)[0]
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*_`#>→]/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

const linksIn = (md) =>
  [...md.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)]
    .map(([, label, url]) => ({ label: label.replace(/^→\s*/, ''), url }))
    .filter((l) => l.url.startsWith('/') || /^https:\/\/(wa\.me|github\.com|www\.linkedin\.com)\//.test(l.url))
    .slice(0, 4);

const guidedSections = () =>
  Array.from(document.querySelectorAll('.jarvis-section[data-jarvis-explain]')).filter((el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed');

const HIGHLIGHT = '0 0 0 2px var(--color-accent), 0 0 40px -6px var(--color-accent)';
const clearHighlights = () => document.querySelectorAll('.jarvis-section').forEach((el) => gsap.to(el, { boxShadow: 'none', duration: 0.4 }));
const highlight = (el) => {
  clearHighlights();
  gsap.to(el, { boxShadow: HIGHLIGHT, duration: 0.5 });
};

// After navigating, wait for the new page's guided sections to mount
const whenPageReady = (path, run) => {
  let tries = 0;
  const check = () => {
    if (window.location.pathname.replace(/\/$/, '') === path.replace(/\/$/, '') && guidedSections().length) return run();
    if (++tries > 30) return run();
    setTimeout(check, 150);
  };
  setTimeout(check, 700);
};


export const JarvisCore = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const lenis = useLenis();
  const { persona, region } = usePersona();

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | listening | thinking | speaking | paused
  const [micOn, setMicOn] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [prefs, setPrefs] = useState(readPrefs);
  const [caption, setCaption] = useState(null); // { text, progress }
  const [heard, setHeard] = useState(null); // { text, final }
  const [tour, setTour] = useState(null); // { label, stop, stops, sec, secs, page }
  const [tourDone, setTourDone] = useState(false);
  const [links, setLinks] = useState([]);

  const speechRef = useRef(null);
  const recRef = useRef(null);
  const micRef = useRef(false);
  const speakingRef = useRef(false);
  const tourRef = useRef(null); // { id, stops, stopIdx, sections, secIdx, path }
  const captionTimer = useRef(0);
  const api = useRef({});

  const savePrefs = (next) => {
    setPrefs(next);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      // private mode: preferences last for this visit only
    }
  };

  /* ---------- listening ---------- */

  const startListening = useCallback(() => {
    if (!micRef.current || speakingRef.current || !recRef.current) return;
    try {
      recRef.current.start();
    } catch {
      // already listening
    }
  }, []);

  const stopListening = useCallback(() => {
    try {
      recRef.current?.abort();
    } catch {
      // not listening
    }
  }, []);

  /* ---------- speaking ---------- */

  const say = useCallback(
    (text, then) => {
      // Silence the previous line without letting its end handler run
      const previous = speechRef.current;
      speechRef.current = null;
      previous?.stop();
      clearTimeout(captionTimer.current);
      speakingRef.current = true;
      stopListening();
      setStatus('speaking');
      setCaption({ text, progress: 0 });
      const handle = speak(text, {
        onProgress: (p) => setCaption((c) => (c && c.text === text ? { ...c, progress: p } : c)),
        onEnd: (finished) => {
          if (speechRef.current !== handle) return;
          speechRef.current = null;
          speakingRef.current = false;
          setStatus(micRef.current ? 'listening' : 'idle');
          captionTimer.current = setTimeout(() => setCaption(null), 1800);
          if (finished) then?.();
          setTimeout(startListening, 250);
        },
      });
      speechRef.current = handle;
    },
    [startListening, stopListening]
  );

  /* ---------- scrolling & sections ---------- */

  const scrollToSection = useCallback(
    (el, done) => {
      const rect = el.getBoundingClientRect();
      const fits = rect.height < window.innerHeight - 200;
      const visible = rect.top >= 90 && rect.bottom <= window.innerHeight - 90;
      if (visible) return done();
      const offset = fits ? -(window.innerHeight / 2 - rect.height / 2) : -110;
      if (lenis) lenis.scrollTo(el, { offset, duration: 1.1, onComplete: done, force: true });
      else {
        window.scrollTo({ top: rect.top + window.scrollY + offset, behavior: 'smooth' });
        setTimeout(done, 900);
      }
    },
    [lenis]
  );

  const explainHere = useCallback(() => {
    const sections = guidedSections();
    const mid = window.innerHeight / 2;
    let best = null;
    let bestDist = Infinity;
    sections.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 60 || r.top > window.innerHeight - 60) return;
      const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (d < bestDist) {
        bestDist = d;
        best = el;
      }
    });
    if (!best) return say(LINES.noNote);
    highlight(best);
    say(best.getAttribute('data-jarvis-explain'), () => setTimeout(clearHighlights, 600));
  }, [say]);

  const explainSection = useCallback(
    (id) => {
      const el = document.getElementById(id);
      const target = el?.matches('.jarvis-section[data-jarvis-explain]') ? el : el?.querySelector('.jarvis-section[data-jarvis-explain]');
      if (!target) return el && scrollToSection(el, () => {});
      scrollToSection(target, () => {
        highlight(target);
        say(target.getAttribute('data-jarvis-explain'), () => setTimeout(clearHighlights, 600));
      });
    },
    [say, scrollToSection]
  );

  /* ---------- tour ---------- */

  const stopTour = useCallback(
    (announce) => {
      const was = tourRef.current;
      tourRef.current = null;
      setTour(null);
      clearHighlights();
      if (announce && was) say(LINES.stopped);
      else if (was) speechRef.current?.stop();
    },
    [say]
  );

  const playSection = useCallback(
    (id, idx) => {
      const t = tourRef.current;
      if (!t || t.id !== id) return;
      if (idx >= t.sections.length) return api.current.runStop(id, t.stopIdx + 1);
      t.secIdx = idx;
      setTour((s) => s && { ...s, sec: idx + 1, secs: t.sections.length });
      const el = t.sections[idx];
      scrollToSection(el, () => {
        if (tourRef.current?.id !== id) return;
        highlight(el);
        say(el.getAttribute('data-jarvis-explain'), () => setTimeout(() => api.current.playSection(id, idx + 1), 500));
      });
    },
    [say, scrollToSection]
  );

  const runStop = useCallback(
    (id, stopIdx) => {
      const t = tourRef.current;
      if (!t || t.id !== id) return;
      if (stopIdx >= t.stops.length) {
        tourRef.current = null;
        setTour(null);
        clearHighlights();
        setTourDone(true);
        setOpen(true);
        return say(LINES.tourEnd);
      }
      const stop = t.stops[stopIdx];
      t.stopIdx = stopIdx;
      t.path = stop.path;
      const name = PAGE_NAMES[stop.path] || 'next';
      setTour((s) => s && { ...s, stop: stopIdx + 1, page: name, sec: 0, secs: 0 });
      const begin = () =>
        whenPageReady(stop.path, () => {
          if (tourRef.current?.id !== id) return;
          let sections = guidedSections();
          if (stop.from) {
            const anchor = document.getElementById(stop.from);
            const first = anchor && sections.findIndex((el) => el === anchor || anchor.contains(el));
            if (first > 0) sections = sections.slice(first);
          }
          t.sections = sections.slice(0, stop.max);
          playSection(id, 0);
        });
      const go = () => {
        if (window.location.pathname !== stop.path) navigate(stop.path);
        begin();
      };
      if (stopIdx === 0) go();
      else say(nextPage(name), go);
    },
    [navigate, playSection, say]
  );

  const startTour = useCallback(() => {
    const plan = tourFor(persona);
    const id = Date.now();
    tourRef.current = { id, stops: plan.stops, stopIdx: 0, sections: [], secIdx: 0, path: plan.stops[0].path };
    setTourDone(false);
    setLinks([]);
    setTour({ label: plan.label, stop: 1, stops: plan.stops.length, sec: 0, secs: 0, page: PAGE_NAMES[plan.stops[0].path] });
    say(plan.intro, () => runStop(id, 0));
  }, [persona, runStop, say]);

  const step = useCallback(
    (delta) => {
      const t = tourRef.current;
      if (!t) return;
      speechRef.current?.stop();
      const next = t.secIdx + delta;
      if (next < 0) {
        if (t.stopIdx > 0) runStop(t.id, t.stopIdx - 1);
        else playSection(t.id, 0);
      } else playSection(t.id, next);
    },
    [playSection, runStop]
  );

  const pause = useCallback(() => {
    if (!speechRef.current) return;
    speechRef.current.pause();
    setStatus('paused');
  }, []);
  const resume = useCallback(() => {
    if (!speechRef.current) return;
    speechRef.current.resume();
    setStatus('speaking');
  }, []);

  /* ---------- AI answers ---------- */

  const askAI = useCallback(
    async (question) => {
      setStatus('thinking');
      setLinks([]);
      try {
        let sessionId = null;
        try {
          sessionId = sessionStorage.getItem(SESSION_KEY);
        } catch {
          // no storage: each question starts fresh
        }
        const post = (body) =>
          fetch(`${API}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const body = { message: question, persona, region, channel: 'voice', ...(sessionId ? { sessionId } : {}) };
        let res = await post(body);
        if (sessionId && (res.status === 404 || res.status === 400)) {
          delete body.sessionId;
          res = await post(body);
        }
        if (res.status === 429) return say(LINES.busy);
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) throw new Error(`chat ${res.status}`);
        try {
          if (data.sessionId) sessionStorage.setItem(SESSION_KEY, data.sessionId);
        } catch {
          // ignore
        }
        setLinks(linksIn(data.message));
        say(toSpeech(data.message) || LINES.aiError);
      } catch {
        say(LINES.aiError);
      }
    },
    [persona, region, say]
  );

  /* ---------- commands ---------- */

  const handleCommand = useCallback(
    (raw) => {
      const transcript = raw.trim();
      if (!transcript) return;
      const intent = analyzeIntent(transcript.toLowerCase(), { persona });
      if (!intent) return askAI(transcript);
      if (intent.type === 'CONTROL') {
        const a = intent.action;
        if (a === 'stop') return tourRef.current ? stopTour(true) : speechRef.current?.stop();
        if (a === 'pause') return pause();
        if (a === 'resume') return resume();
        if (a === 'next') return step(1);
        if (a === 'prev') return step(-1);
      }
      if (tourRef.current) stopTour(false);
      if (intent.type === 'START_TOUR') return startTour();
      if (intent.type === 'CURRENT_CONTEXT') return explainHere();
      if (intent.type === 'PAGE') return say(opening(intent.name), () => navigate(intent.path));
      if (intent.type === 'SECTION') {
        return say(opening(intent.name), () => {
          if (window.location.pathname !== intent.path) {
            navigate(intent.path);
            whenPageReady(intent.path, () => explainSection(intent.id));
          } else explainSection(intent.id);
        });
      }
    },
    [askAI, explainHere, explainSection, navigate, pause, persona, resume, say, startTour, step, stopTour]
  );

  // Latest functions for the recogniser's callbacks, which are created once
  useEffect(() => {
    api.current = { handleCommand, runStop, playSection };
  });

  /* ---------- recogniser ---------- */

  useEffect(() => {
    if (!Recognition) return;
    const rec = new Recognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = prefs.lang === 'ur' ? 'ur-PK' : 'en-US';
    rec.onstart = () => !speakingRef.current && setStatus('listening');
    rec.onresult = (e) => {
      const r = e.results[e.resultIndex];
      const text = r[0].transcript;
      setHeard({ text, final: r.isFinal });
      if (r.isFinal) api.current.handleCommand(text);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        micRef.current = false;
        setMicOn(false);
        setStatus('idle');
        setMicNote('Microphone is blocked. Allow it from the icon in the address bar, or use the buttons.');
      } else if (e.error === 'language-not-supported') {
        setMicNote('This browser cannot listen in that language. Switch to English.');
      }
    };
    rec.onend = () => {
      if (micRef.current && !speakingRef.current) {
        try {
          rec.start();
        } catch {
          // restarting too fast; the next end event retries
        }
      } else if (!speakingRef.current) setStatus('idle');
    };
    recRef.current = rec;
    if (micRef.current && !speakingRef.current) {
      try {
        rec.start();
      } catch {
        // ignore
      }
    }
    return () => {
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // ignore
      }
    };
  }, [prefs.lang]);

  const toggleMic = () => {
    if (!Recognition) return;
    const on = !micRef.current;
    micRef.current = on;
    setMicOn(on);
    setMicNote('');
    if (on) {
      setHeard(null);
      setStatus('listening');
      say(LINES.hello);
    } else {
      stopListening();
      if (!speakingRef.current) setStatus('idle');
    }
  };

  /* ---------- page changes, keys, cleanup ---------- */

  // Leaving the tour's page by hand ends the tour
  useEffect(() => {
    const t = tourRef.current;
    if (t && t.path && pathname !== t.path) {
      const timer = setTimeout(() => {
        if (tourRef.current === t && window.location.pathname !== t.path) stopTour(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [pathname, stopTour]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (tourRef.current) stopTour(false);
      else speechRef.current?.stop();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stopTour]);

  useEffect(
    () => () => {
      speechRef.current?.stop();
      clearTimeout(captionTimer.current);
    },
    []
  );

  const closeAll = () => {
    if (tourRef.current) stopTour(false);
    speechRef.current?.stop();
    if (micRef.current) toggleMic();
    setOpen(false);
  };

  /* ---------- UI ---------- */

  const orbState = status === 'idle' && micOn ? 'listening' : status;
  const statusText = {
    idle: micOn ? 'Listening' : 'Ready',
    listening: prefs.lang === 'ur' ? 'Listening (Urdu)…' : 'Listening… try "give me a tour"',
    thinking: 'Thinking…',
    speaking: 'Speaking',
    paused: 'Paused',
  }[status];
  const plan = tourFor(persona);
  const words = caption ? caption.text.split(' ') : [];
  const spoken = caption ? Math.round(words.length * caption.progress) : 0;
  const btn = 'flex items-center gap-2.5 w-full px-3.5 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] text-left text-[0.9375rem] text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60';
  const iconBtn = 'w-10 h-10 grid place-items-center rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-30';
  const progress = tour ? ((tour.stop - 1 + (tour.secs ? tour.sec / tour.secs : 0)) / tour.stops) * 100 : 0;

  return (
    <>
      {/* Captions */}
      {prefs.captions && (caption || (heard && micOn)) && (
        <div className="fixed z-[8990] left-1/2 -translate-x-1/2 top-20 md:top-auto md:bottom-14 w-[min(620px,calc(100vw-2rem))] pointer-events-none" aria-hidden="true">
          <div className="jv-pop rounded-2xl bg-[#0b0b0d]/85 backdrop-blur-md text-white px-5 py-3.5 shadow-2xl border border-white/10">
            {heard && micOn && !caption && (
              <p className="text-sm text-white/60">
                <span className="font-meta text-[0.6875rem] tracking-[0.18em] text-white/40 mr-2">YOU</span>
                {heard.text}
              </p>
            )}
            {caption && (
              <p className="text-[1.0625rem] md:text-lg leading-snug" dir="auto">
                <span className="font-meta text-[0.6875rem] tracking-[0.18em] text-[var(--color-accent)] mr-2 align-middle">JARVIS</span>
                {words.map((w, i) => (
                  <span key={i} className={`transition-colors duration-200 ${i < spoken ? 'text-white' : 'text-white/35'}`}>
                    {w}{' '}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      )}
      {/* Screen readers get each spoken line once */}
      <p className="sr-only" aria-live="polite">{caption?.progress >= 1 ? caption.text : ''}</p>

      <div data-hud="jarvis" data-open={open || !!tour} className="max-md:[html[data-chat=open]_&]:hidden fixed bottom-[10.5rem] right-4 [html[data-dock=hidden]_&:not([data-open=true])]:translate-x-[calc(100%+2rem)] [html[data-dock=hidden]_&:not([data-open=true])]:opacity-0 transition-[transform,opacity] duration-300 md:bottom-24 md:left-8 md:right-auto z-[9000] flex flex-col items-end md:items-start gap-3">
        {open && (
          <div role="dialog" aria-label="Jarvis voice guide" className="jv-pop w-[min(340px,calc(100vw-2rem))] rounded-3xl bg-[#0b0b0d]/95 backdrop-blur-xl text-white border border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] overflow-hidden max-md:max-h-[calc(100dvh-15.5rem)] max-md:overflow-y-auto overscroll-contain">
            <div className="relative px-5 pt-5 pb-4">
              <div className="pointer-events-none absolute -top-20 -left-10 w-56 h-56 rounded-full opacity-40 blur-3xl" style={{ background: 'var(--color-accent)' }} />
              <div className="relative flex items-center gap-3">
                <JarvisOrb state={orbState} size={44} />
                <div className="flex-1 min-w-0">
                  <p className="font-display text-lg leading-tight">Jarvis</p>
                  <p className="text-xs text-white/55 truncate">{statusText}</p>
                </div>
                <button onClick={closeAll} className="p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10" aria-label="Close Jarvis and stop">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-4 pb-4 space-y-2.5">
              {tour ? (
                <div className="rounded-2xl bg-white/[0.06] p-4">
                  <div className="flex items-baseline justify-between text-xs text-white/60 mb-2">
                    <span className="text-white">{tour.label}</span>
                    <span>
                      {tour.page} · {tour.secs ? `${tour.sec} of ${tour.secs}` : '…'}
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-white/10 overflow-hidden mb-4">
                    <div className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-500" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <button className={iconBtn} onClick={() => step(-1)} aria-label="Previous section">
                      <SkipBack className="w-4 h-4" />
                    </button>
                    {status === 'paused' ? (
                      <button className={`${iconBtn} !w-12 !h-12 !bg-white !text-black`} onClick={resume} aria-label="Resume">
                        <Play className="w-5 h-5" />
                      </button>
                    ) : (
                      <button className={`${iconBtn} !w-12 !h-12 !bg-white !text-black`} onClick={pause} disabled={status !== 'speaking'} aria-label="Pause">
                        <Pause className="w-5 h-5" />
                      </button>
                    )}
                    <button className={iconBtn} onClick={() => step(1)} aria-label="Next section">
                      <SkipForward className="w-4 h-4" />
                    </button>
                    <button className={iconBtn} onClick={() => stopTour(true)} aria-label="Stop the tour">
                      <Square className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button className={btn} onClick={startTour}>
                    <MapIcon className="w-4 h-4 text-[var(--color-accent)]" />
                    <span className="flex-1">{tourDone ? 'Take the tour again' : `Give me a tour`}</span>
                    <span className="text-xs text-white/40">{plan.label}</span>
                  </button>
                  <button className={btn} onClick={explainHere}>
                    <Sparkles className="w-4 h-4 text-[var(--color-accent)]" />
                    Explain this section
                  </button>
                  {Recognition ? (
                    <button className={`${btn} ${micOn ? '!bg-[var(--color-accent)]/25 ring-1 ring-[var(--color-accent)]/60' : ''}`} onClick={toggleMic} aria-pressed={micOn}>
                      {micOn ? <MicOff className="w-4 h-4 text-[var(--color-accent)]" /> : <Mic className="w-4 h-4 text-[var(--color-accent)]" />}
                      <span className="flex-1">{micOn ? 'Stop listening' : 'Talk to me'}</span>
                      <span className="text-xs text-white/40">ask anything</span>
                    </button>
                  ) : (
                    <p className="px-1 text-xs text-white/50">Voice commands need Chrome or Edge. The buttons work everywhere.</p>
                  )}
                  <button className={btn} onClick={() => window.dispatchEvent(new CustomEvent('open-chat'))}>
                    <MessageCircle className="w-4 h-4 text-[var(--color-accent)]" />
                    Ask in the chat instead
                  </button>
                </>
              )}

              {tourDone && !tour && (
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="block text-center px-4 py-3 rounded-2xl bg-[var(--color-accent)] text-white text-[0.9375rem] hover:opacity-90">
                  Message Ahmed on WhatsApp
                </a>
              )}

              {links.length > 0 && !tour && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {links.map((l) => (
                    <button
                      key={l.url}
                      onClick={() => (l.url.startsWith('/') ? navigate(l.url) : window.open(l.url, '_blank', 'noopener'))}
                      className="px-3 py-1.5 rounded-full border border-white/15 text-xs text-white/80 hover:text-white hover:border-white/40"
                    >
                      {l.label} →
                    </button>
                  ))}
                </div>
              )}

              {micNote && <p className="px-1 text-xs text-amber-300/90">{micNote}</p>}

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <button
                  onClick={() => savePrefs({ ...prefs, captions: !prefs.captions })}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs ${prefs.captions ? 'text-white bg-white/10' : 'text-white/45 hover:text-white'}`}
                  aria-pressed={prefs.captions}
                >
                  <Captions className="w-3.5 h-3.5" /> Captions
                </button>
                {Recognition && (
                  <div className="flex items-center gap-1 rounded-full bg-white/[0.06] p-0.5 text-xs" role="group" aria-label="Listening language">
                    {[
                      ['en', 'EN'],
                      ['ur', 'اردو'],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        onClick={() => {
                          savePrefs({ ...prefs, lang: id });
                          setMicNote(id === 'ur' && !hasUrduVoice() ? 'Urdu answers show as captions; this device has no Urdu voice.' : '');
                        }}
                        className={`px-2.5 py-1 rounded-full ${prefs.lang === id ? 'bg-white text-black' : 'text-white/60 hover:text-white'}`}
                        aria-pressed={prefs.lang === id}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Hide Jarvis panel' : 'Open Jarvis, the voice guide'}
          data-cursor="JARVIS"
          className="group flex items-center gap-2.5 pl-1.5 pr-1.5 md:pr-4 py-1.5 rounded-full bg-[#0b0b0d] text-white border border-white/10 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)] hover:border-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
        >
          <JarvisOrb state={orbState} size={36} />
          <span className="hud-text hidden md:flex flex-col items-start leading-tight">
            <span className="text-sm font-medium">Jarvis</span>
            <span className="text-[0.6875rem] text-white/50">{tour ? `${tour.label} · ${tour.page}` : status === 'idle' && !micOn ? 'Voice guide' : statusText}</span>
          </span>
        </button>
      </div>
    </>
  );
};
