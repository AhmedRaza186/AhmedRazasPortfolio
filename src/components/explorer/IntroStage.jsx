import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { GREEN } from './studio';

/*
 * SAMPLE. The room next door: scroll (or the button) goes into the green screen and plays his
 * introduction there; scrolling back only comes out of the film. Esc or the button leaves the room. Put the film in public/assets/intro
 * and its path in VIDEO; until then the green screen says what will be there.
 */
const VIDEO = '';
const MOVE = 1700; // ms a move takes; scrolling is ignored until it is over
const btn = 'inline-flex items-center justify-center min-h-11 px-5 rounded-full text-[15px] font-medium active:scale-[0.97] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]';

export const IntroStage = ({ mode, green, setMode }) => {
  const lenis = useLenis();
  const watch = useRef(null);
  const close = useRef(null);
  const film = useRef(null);
  const modeRef = useRef(mode);
  const [blocked, setBlocked] = useState(false);
  const showing = mode === 'play' && green;

  useEffect(() => {
    modeRef.current = mode;
    document.documentElement.dataset.intro = mode;
    watch.current?.focus({ preventScroll: true });
  }, [mode]);

  // The page stands still while we are in here: wheel, swipe and arrow keys move between the two
  useEffect(() => {
    lenis?.stop();
    let ready = performance.now() + MOVE;
    let y0 = 0;
    const go = (d) => {
      if (performance.now() < ready) return;
      const now = modeRef.current;
      const to = d > 0 ? (now === 'room' ? 'play' : null) : now === 'play' ? 'room' : null;
      if (!to) return;
      ready = performance.now() + MOVE;
      setMode(to);
    };
    const wheel = (e) => { e.preventDefault(); if (Math.abs(e.deltaY) > 8) go(e.deltaY); };
    const start = (e) => { y0 = e.touches[0].clientY; };
    const move = (e) => {
      if (e.cancelable) e.preventDefault();
      const d = y0 - e.touches[0].clientY;
      if (Math.abs(d) > 45) { go(d); y0 = e.touches[0].clientY; }
    };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); setMode(modeRef.current === 'play' ? 'room' : 'off'); return; }
      if (e.key === ' ' && e.target.closest?.('button, a, input, textarea, video')) return;
      const d = { ArrowDown: 1, PageDown: 1, ' ': 1, End: 1, ArrowUp: -1, PageUp: -1, Home: -1 }[e.key];
      if (d) { e.preventDefault(); go(d); }
    };
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('keydown', key);
    return () => {
      lenis?.start();
      delete document.documentElement.dataset.intro;
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('keydown', key);
    };
  }, [lenis, setMode]);

  useEffect(() => {
    if (!showing) return;
    close.current?.focus({ preventScroll: true });
    film.current?.play().then(() => setBlocked(false), () => setBlocked(true));
  }, [showing]);

  return (
    <div className="absolute inset-0 z-20 pointer-events-none" role="region" aria-label="Introduction">
      {mode === 'room' && (
        <div className="xr-rise absolute pointer-events-auto inset-x-3 bottom-3 min-[900px]:inset-x-auto min-[900px]:bottom-auto min-[900px]:top-1/2 min-[900px]:left-[max(2.5rem,calc((100vw-1320px)/2))] min-[900px]:w-[min(380px,34vw)]">
          <div className="min-[900px]:-translate-y-1/2 rounded-3xl bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] shadow-[0_30px_70px_-30px_rgba(20,20,40,.45)] p-5 md:p-7">
            <h2 className="font-display font-medium text-[clamp(1.5rem,3.1vw,2.9rem)] leading-[1.04] tracking-[-0.035em] text-balance">I’m recording my introduction.</h2>
            <p className="mt-3 text-[15px] md:text-[17px] leading-relaxed text-[var(--color-text-secondary)]">Scroll to watch it.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button ref={watch} type="button" onClick={() => setMode('play')} className={`${btn} bg-[var(--color-text-primary)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)] hover:text-white`}>Watch it</button>
              <button type="button" onClick={() => setMode('off')} className={`${btn} border border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)]`}>Back to the desk →</button>
            </div>
          </div>
        </div>
      )}
      {showing && (
        <div className="absolute inset-0 pointer-events-auto grid place-items-center text-white" style={{ background: GREEN }}>
          {VIDEO
            ? <video ref={film} src={VIDEO} playsInline controls={blocked} onEnded={() => setMode('room')} className="xr-video w-full h-full object-cover" />
            : (
              <div className="xr-video text-center px-6">
                <p className="font-display font-medium text-[clamp(2.4rem,7vw,6rem)] leading-[0.98] tracking-[-0.04em]">My introduction plays here.</p>
                <p className="mt-4 text-[17px]">Sample screen. The video fills all of this.</p>
              </div>
            )}
          <button ref={close} type="button" onClick={() => setMode('room')} className={`${btn} absolute right-4 top-4 md:right-8 md:top-8 bg-black/80 text-white hover:bg-black`}>Close ✕</button>
        </div>
      )}
    </div>
  );
};
