import { Suspense, lazy, useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, Sparkles, Map, Mic, MicOff, Star, Square } from 'lucide-react';
import { Aru2D, Aru2DDefs } from './Aru2D';

const AruWalker = lazy(() => import('./AruWalker'));
const hasWebGL = (() => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
})();

/*
  Aru walks along the bottom of the screen and is the one entry point for
  chat, the voice guide, "explain this section", the tour and feedback.
  Tap him for the menu, drag him to pick him up.

  He talks to the other widgets only through window events:
    out: aru:chat {open} · aru:explain · aru:tour · aru:stop · aru:voice · open-feedback
    in:  aru:chat-state {open, mood} · aru:voice-state {active, speaking, listening}
         aru:tour-state {on} · aru:say {text, ms?} · aru:say-end
*/

const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

// One short hint per kind of page, once per session.
const HINTS = [
  [/^\/$/, "Hi, I'm Aru. Tap me to chat, get a guided tour, or leave feedback."],
  [/^\/work\/.+/, 'Want the short version of this project? Tap me and pick "Explain this section".'],
  [/^\/work\/?$/, 'Each project page has a walkthrough video. Open one to watch it.'],
  [/^\/contact/, 'Tap me if you would rather ask a question first.'],
  [/.*/, 'Tap me and I can explain this page out loud.'],
];

const CHAT_FACE = { thinking: 'thinking', speaking: 'speaking', listening: 'idle', happy: 'happy', idle: 'idle' };
const canListen = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

export function RoamingAru() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ids = { shade: `aruShade${uid}`, glow: `aruGlow${uid}` };
  const { pathname } = useLocation();

  const [desk, setDesk] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const H = desk ? 140 : 100;
  const W = H * 0.8;
  const ground = desk ? 6 : 104;

  const [action, setAction] = useState('idle');
  const [facing, setFacing] = useState('front');
  const [held, setHeld] = useState(false);
  const [menu, setMenu] = useState(false);
  const [say, setSay] = useState(null);
  const [align, setAlign] = useState('center');
  const [chat, setChat] = useState({ open: false, mood: 'idle' });
  const [voice, setVoice] = useState({ active: false, speaking: false, listening: false });
  const [touring, setTouring] = useState(false);

  const wrap = useRef(null);
  const root = useRef(null);
  const sayTimer = useRef(0);
  const m = useRef({ x: -1, target: 0, lift: 0, vy: 0, next: 0, wave: 0, act: 'idle', facing: 'front', busy: false, home: null, drag: false, press: null, justDragged: false, W, H, ground, reduce });

  // Bubbles open toward the middle of the screen so they never run off an edge.
  const place = useCallback(() => {
    const x = m.current.x;
    const vw = window.innerWidth;
    setAlign(x < 150 ? 'left' : x > vw - 150 ? 'right' : 'center');
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setDesk(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    const s = m.current;
    s.busy = menu || !!say || chat.open || voice.speaking || touring || held;
    s.home = chat.open ? 'right' : null;
    Object.assign(s, { W, H, ground, reduce });
  }, [menu, say, chat.open, voice.speaking, touring, held, W, H, ground, reduce]);

  useEffect(() => {
    const s = m.current;
    if (chat.open) s.wave = performance.now() + 1500;
    else s.next = performance.now() + 1500;
  }, [chat.open]);

  // Movement loop: writes the wrapper's transform directly, re-renders only when the pose changes.
  useEffect(() => {
    const s = m.current;
    if (s.x < 0) {
      s.x = window.innerWidth - s.W / 2 - 40;
      s.target = s.x;
      s.next = performance.now() + 3000;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const vw = window.innerWidth;
      const half = s.W / 2;
      const min = half + 8;
      const max = vw - half - 8;
      let act;
      let dir = 'front';

      if (s.drag) {
        act = 'hang';
      } else {
        if (s.lift > 0) {
          s.vy += 2600 * dt;
          s.lift = Math.max(0, s.lift - s.vy * dt);
          if (s.lift === 0) s.vy = 0;
        }
        if (s.home === 'right') s.target = max - (vw >= 768 ? 40 : 0);
        else if (s.busy) s.target = s.x;
        else if (!s.reduce && now > s.next && Math.abs(s.target - s.x) < 1) {
          if (Math.random() < 0.35) {
            s.next = now + 2500 + Math.random() * 3500;
            if (Math.random() < 0.3) s.wave = now + 1400;
          } else {
            s.target = min + Math.random() * (max - min);
            s.next = now + 1500 + Math.random() * 4000;
          }
        }
        s.target = Math.min(max, Math.max(min, s.target));
        const d = s.target - s.x;
        if (s.lift > 0) {
          act = 'hang';
        } else if (Math.abs(d) > 1 && !s.reduce) {
          const run = Math.abs(d) > 420;
          s.x += Math.sign(d) * Math.min(Math.abs(d), (run ? 230 : 70) * dt);
          act = run ? 'run' : 'walk';
          dir = d > 0 ? 'right' : 'left';
        } else {
          s.x = Math.min(max, Math.max(min, s.reduce ? s.target : s.x));
          act = now < s.wave ? 'wave' : 'idle';
        }
      }
      if (s.act !== act) {
        s.act = act;
        setAction(act);
      }
      if (s.facing !== dir) {
        s.facing = dir;
        setFacing(dir);
      }
      if (wrap.current) wrap.current.style.transform = `translate3d(${(s.x - half).toFixed(1)}px, ${(-s.lift).toFixed(1)}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Messages from the chat window and the voice guide.
  useEffect(() => {
    const onChat = (e) => setChat(e.detail);
    const onVoice = (e) => setVoice(e.detail);
    const onTour = (e) => setTouring(!!e.detail?.on);
    const onSay = (e) => {
      clearTimeout(sayTimer.current);
      place();
      setMenu(false);
      setSay({ text: e.detail.text });
      if (e.detail.ms) sayTimer.current = setTimeout(() => setSay(null), e.detail.ms);
    };
    const onSayEnd = () => {
      clearTimeout(sayTimer.current);
      sayTimer.current = setTimeout(() => setSay(null), 1200);
    };
    window.addEventListener('aru:chat-state', onChat);
    window.addEventListener('aru:voice-state', onVoice);
    window.addEventListener('aru:tour-state', onTour);
    window.addEventListener('aru:say', onSay);
    window.addEventListener('aru:say-end', onSayEnd);
    return () => {
      clearTimeout(sayTimer.current);
      window.removeEventListener('aru:chat-state', onChat);
      window.removeEventListener('aru:voice-state', onVoice);
      window.removeEventListener('aru:tour-state', onTour);
      window.removeEventListener('aru:say', onSay);
      window.removeEventListener('aru:say-end', onSayEnd);
    };
  }, [place]);

  // Page hint, once per kind of page per session.
  useEffect(() => {
    const i = HINTS.findIndex(([re]) => re.test(pathname));
    const key = `aru-hint-${i}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      return;
    }
    const t = setTimeout(() => {
      if (m.current.busy) return;
      try {
        sessionStorage.setItem(key, '1');
      } catch {
        // storage blocked: the hint may show again, which is harmless
      }
      m.current.wave = performance.now() + 1600;
      send('aru:say', { text: HINTS[i][1], ms: 7000 });
    }, 4000);
    return () => clearTimeout(t);
  }, [pathname]);

  // Close the menu on Escape or a tap elsewhere.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e) => e.key === 'Escape' && setMenu(false);
    const onDown = (e) => {
      if (root.current && !root.current.contains(e.target)) setMenu(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [menu]);

  const onPointerDown = (e) => {
    m.current.press = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const s = m.current;
    if (!s.press) return;
    if (!s.drag && Math.hypot(e.clientX - s.press.x, e.clientY - s.press.y) > 6) {
      s.drag = true;
      setHeld(true);
      setMenu(false);
      setSay(null);
    }
    if (s.drag) {
      s.x = e.clientX;
      s.target = e.clientX;
      s.lift = Math.max(0, window.innerHeight - s.ground - e.clientY - s.H * 0.92);
    }
  };
  const onPointerUp = () => {
    const s = m.current;
    s.justDragged = s.drag;
    s.press = null;
    if (s.drag) {
      s.drag = false;
      s.vy = 0;
      s.next = performance.now() + 2500;
      setHeld(false);
    }
  };
  const onClick = () => {
    const s = m.current;
    if (s.justDragged) {
      s.justDragged = false;
      return;
    }
    if (voice.speaking) send('aru:stop');
    setSay(null);
    place();
    setMenu((v) => !v);
  };

  const pick = (fn) => () => {
    setMenu(false);
    fn();
  };

  const face = held
    ? 'surprised'
    : voice.speaking
      ? 'speaking'
      : chat.open
        ? CHAT_FACE[chat.mood] ?? 'happy'
        : menu || say
          ? 'happy'
          : 'idle';

  // 2D Aru: shown while the 3D one loads, and on devices without WebGL
  const flat = (
    <svg viewBox="-72 -184 144 192" width={W} height={H} className="overflow-visible" aria-hidden="true">
      <defs>
        <Aru2DDefs ids={ids} />
      </defs>
      <Aru2D action={action} facing={facing} face={face} still={reduce} ids={ids} />
    </svg>
  );

  const bubblePos = align === 'left' ? 'left-0' : align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2';
  const item = 'w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-[0.9375rem] text-[var(--color-text-primary)] hover:bg-[var(--color-canvas)] focus-visible:bg-[var(--color-canvas)] focus:outline-none transition-colors';
  const voiceLabel = voice.speaking ? 'Speaking…' : voice.listening ? 'Listening… say "give me a tour"' : 'Voice on';

  return (
    <div className="fixed left-0 z-[995] pointer-events-none" style={{ bottom: ground }}>
      <div ref={wrap} className="relative will-change-transform" style={{ width: W, height: H }}>
        <div ref={root} className="contents">
          {(menu || say || voice.active) && (
            <div className={`pointer-events-auto absolute ${bubblePos} w-64 max-w-[calc(100vw-1.5rem)]`} style={{ bottom: H + 6 }}>
              {menu ? (
                <div role="menu" aria-label="Aru menu" className="bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] rounded-2xl shadow-2xl p-2 animate-in fade-in slide-in-from-bottom-2">
                  <p className="px-3 pt-1 pb-2 text-sm text-[var(--color-text-secondary)]">Hi! What can I do for you?</p>
                  <button role="menuitem" className={item} onClick={pick(() => send('aru:chat', { open: !chat.open }))}>
                    <MessageCircle className="w-4 h-4 shrink-0" /> {chat.open ? 'Close the chat' : 'Chat with me'}
                  </button>
                  <button role="menuitem" className={item} onClick={pick(() => send('aru:explain'))}>
                    <Sparkles className="w-4 h-4 shrink-0" /> Explain this section
                  </button>
                  {touring ? (
                    <button role="menuitem" className={item} onClick={pick(() => send('aru:stop'))}>
                      <Square className="w-4 h-4 shrink-0" /> Stop the tour
                    </button>
                  ) : (
                    <button role="menuitem" className={item} onClick={pick(() => send('aru:tour'))}>
                      <Map className="w-4 h-4 shrink-0" /> Give me a tour
                    </button>
                  )}
                  {canListen && (
                    <button role="menuitem" className={item} onClick={pick(() => send('aru:voice'))}>
                      {voice.active ? <MicOff className="w-4 h-4 shrink-0" /> : <Mic className="w-4 h-4 shrink-0" />}
                      {voice.active ? 'Turn off voice commands' : 'Talk to me by voice'}
                    </button>
                  )}
                  <button role="menuitem" className={item} onClick={pick(() => send('open-feedback'))}>
                    <Star className="w-4 h-4 shrink-0" /> Leave feedback
                  </button>
                </div>
              ) : say ? (
                <button
                  onClick={() => (voice.speaking ? send('aru:stop') : setSay(null))}
                  aria-label="Dismiss Aru's message"
                  className="block w-full text-left bg-[var(--color-text-primary)] text-[var(--color-canvas)] px-4 py-3 rounded-2xl shadow-xl text-[0.9375rem] leading-snug max-h-48 overflow-y-auto animate-in fade-in slide-in-from-bottom-2"
                >
                  <span aria-live="polite">{say.text}</span>
                </button>
              ) : (
                <div className="w-fit mx-auto bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] px-3 py-1.5 rounded-full text-xs font-meta tracking-wider shadow-lg flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${voice.listening ? 'bg-red-500 animate-pulse' : 'bg-[var(--color-accent)]'}`} />
                  <span className="text-[var(--color-text-primary)] whitespace-nowrap">{voiceLabel}</span>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onClick}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            aria-label="Aru, Ahmed's assistant. Open menu"
            aria-haspopup="menu"
            aria-expanded={menu}
            className={`pointer-events-auto absolute inset-0 rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${held ? 'cursor-grabbing' : 'cursor-pointer'}`}
            style={{ touchAction: 'none' }}
          >
            {hasWebGL ? (
              <Suspense fallback={flat}>
                <AruWalker action={action} facing={facing} face={face} still={reduce} width={W} height={H} />
              </Suspense>
            ) : (
              flat
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
