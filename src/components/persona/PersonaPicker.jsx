import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PERSONAS, usePersona } from '../../context/PersonaContext';
import { useTheme } from '../../context/ThemeContext';
import { warmDeveloper, warmExplorer } from '../../utils/warmUp';
import { OpeningLabel } from '../ui/Loading';

// What each row previews on hover: a screenshot of that persona's own home, in the current theme.
const shotFor = (id, theme) => `/assets/persona/${id}-${theme === 'dark' ? 'dark' : 'light'}.webp`;

// The preview follows a mouse, so phones never download its pictures
const hasPreview = () => window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

const karachiTime = () =>
  new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' });

/**
 * "Who's visiting?" entry screen, in the site's own editorial language:
 * numbered rows, an accent wipe on hover and a preview that follows the cursor.
 * Used as the entry gate and as the switcher opened from the navbar chip.
 */
export const PersonaPicker = ({ onPick }) => {
  const { persona } = usePersona();
  const { theme } = useTheme();
  const ref = useRef(null);
  const previewRef = useRef(null);
  const viewRef = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [preview] = useState(hasPreview);
  const [time, setTime] = useState(karachiTime);

  // pointing at the row is enough of a hint to fetch that home
  useEffect(() => {
    const id = chosen || hovered;
    if (id === 'developer') warmDeveloper();
    if (id === 'explorer') warmExplorer();
  }, [hovered, chosen]);

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const t = setInterval(() => setTime(karachiTime()), 20000);
    return () => clearInterval(t);
  }, []);

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.pp-in', { y: 18, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', delay: 0.1 });
      gsap.from('.pp-title .pp-w', { yPercent: 110, duration: 1.1, stagger: 0.08, ease: 'power4.out', delay: 0.15 });
      gsap.from('.pp-row', { y: 40, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', delay: 0.35 });
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  // The window follows the pointer with a little lag; the page behind its glass drifts the other
  // way, so it reads as looking through a window rather than at a picture.
  useEffect(() => {
    const el = previewRef.current;
    if (!el || reduced) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const vx = gsap.quickTo(viewRef.current, 'xPercent', { duration: 0.9, ease: 'power3.out' });
    const vy = gsap.quickTo(viewRef.current, 'yPercent', { duration: 0.9, ease: 'power3.out' });
    const move = (e) => {
      xTo(e.clientX + 28);
      yTo(e.clientY - 130);
      vx((0.5 - e.clientX / window.innerWidth) * 7);
      vy((0.5 - e.clientY / window.innerHeight) * 7);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [reduced]);

  const pick = (id) => {
    if (chosen) return;
    setChosen(id);
    setHovered(null);
    if (reduced) {
      gsap.set('.pp-flood', { opacity: 1 });
      return onPick(id);
    }
    // The chosen row's accent fills the screen, then the site opens.
    gsap.context(() => {
      gsap.to(`.pp-row:not([data-id="${id}"]), .pp-in, .pp-title`, { opacity: 0, duration: 0.3, ease: 'power2.in' });
      const fill = ref.current.querySelector(`.pp-row[data-id="${id}"] .pp-fill`);
      const r = fill.getBoundingClientRect();
      const full = ref.current.querySelector('.pp-flood').offsetHeight;
      gsap.set('.pp-flood', { y: r.top, scaleY: r.height / full, opacity: 1 });
      // The flood stays up: whoever opened the picker lifts it when the new home is ready.
      gsap.to('.pp-flood', { y: 0, scaleY: 1, duration: 0.6, ease: 'power4.inOut', delay: 0.1, onComplete: () => onPick(id) });
    }, ref);
  };

  // 1-4 on the keyboard picks a row.
  useEffect(() => {
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= PERSONAS.length && !e.metaKey && !e.ctrlKey && !e.altKey) pick(PERSONAS[n - 1].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div ref={ref} className="relative min-h-full w-full bg-[var(--color-canvas)] text-[var(--color-text-primary)] flex flex-col px-5 md:px-10 py-6 md:py-8">
      {/* Top: identity */}
      <div className="pp-in flex items-center gap-3 h-10">
        <img src={theme === 'dark' ? '/assets/personal/AhmedRaza-logo-white.webp' : '/assets/personal/AhmedRaza-logo.webp'} alt="" className="h-9 w-auto" />
        <span className="font-body text-base font-semibold tracking-[-0.02em]">Ahmed Raza</span>
      </div>

      {/* Middle: question + choices */}
      <div className="flex-1 flex flex-col justify-center max-w-[1400px] w-full mx-auto py-7 md:py-12">
        <div className="pp-in text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
          BEFORE WE START
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 md:mb-14">
          <h2 className="pp-title font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.04em]">
            {["Who's", 'visiting?'].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.25em]">
                <span className={`pp-w inline-block ${i ? 'text-[var(--color-text-secondary)]' : ''}`}>{w}</span>
              </span>
            ))}
          </h2>
          <p className="pp-in font-body text-base md:text-lg text-[var(--color-text-secondary)] max-w-xs md:text-right">
            Pick one and the site rearranges itself around what you came for.
          </p>
        </div>

        <ul className="border-b border-[var(--color-border-subtle)]" role="list" onPointerLeave={() => setHovered(null)}>
          {PERSONAS.map((p, i) => {
            const active = hovered === p.id || chosen === p.id;
            return (
              <li key={p.id} className="pp-row relative border-t border-[var(--color-border-subtle)]" data-id={p.id}>
                <button
                  type="button"
                  onClick={() => pick(p.id)}
                  onPointerEnter={() => setHovered(p.id)}
                  onFocus={() => setHovered(p.id)}
                  onBlur={() => setHovered(null)}
                  aria-label={`${p.title}: ${p.line}`}
                  className="group relative w-full text-left grid grid-cols-[2.5rem_1fr_auto] md:grid-cols-[5rem_1fr_minmax(0,22rem)_3rem] items-center gap-x-4 py-4 md:py-7 px-1 md:px-3 overflow-hidden focus:outline-none cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className={`pp-fill absolute inset-0 bg-[var(--color-accent)] origin-left transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] ${active ? 'scale-x-100' : 'scale-x-0'}`}
                  />
                  <span className={`relative font-meta text-xs tracking-widest transition-colors duration-300 ${active ? 'text-white/70' : 'text-[var(--color-text-secondary)]'}`}>
                    0{i + 1}
                  </span>
                  <span className={`relative font-display text-[clamp(1.75rem,4.2vw,3.75rem)] leading-none tracking-[-0.035em] transition-[color,transform] duration-500 ${active ? 'text-white translate-x-2 md:translate-x-4' : ''}`}>
                    {p.title}
                    {persona === p.id && (
                      <span className={`ml-3 align-middle font-meta text-[10px] tracking-widest px-2 py-1 rounded-full border ${active ? 'border-white/40 text-white/80' : 'border-[var(--color-border-strong)] text-[var(--color-text-secondary)]'}`}>
                        VIEWING NOW
                      </span>
                    )}
                    <span className={`md:hidden block mt-2 font-body text-sm tracking-normal transition-colors duration-300 ${active ? 'text-white/80' : 'text-[var(--color-text-secondary)]'}`}>
                      {p.line}
                    </span>
                  </span>
                  <span className={`relative hidden md:block font-body text-base transition-colors duration-300 ${active ? 'text-white/85' : 'text-[var(--color-text-secondary)]'}`}>
                    {p.line}
                  </span>
                  <span className={`relative text-xl md:text-2xl justify-self-end transition-[color,transform] duration-500 ${active ? 'text-white rotate-45' : 'text-[var(--color-text-secondary)]'}`} aria-hidden="true">
                    ↗
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom: notes */}
      <div className="pp-in flex flex-wrap items-center justify-between gap-3 font-meta text-[11px] tracking-[0.14em] uppercase text-[var(--color-text-secondary)]">
        <span>Switch any time from the menu<span className="hidden md:inline"> · Press 1–4</span></span>
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
          Karachi {time} · Taking projects
        </span>
      </div>

      {/* Cursor-follow window (desktop pointer only): the persona's home, seen through a browser window */}
      {preview && (() => {
        const open = hovered && !chosen;
        return (
          <div
            ref={previewRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-30 hidden lg:block w-[340px] rounded-xl overflow-hidden border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.45)] transition-[opacity,scale] duration-300"
            style={{ opacity: open ? 1 : 0, scale: open ? '1' : '0.9' }}
          >
            <div className="flex items-center gap-1.5 h-8 px-3 border-b border-[var(--color-border-subtle)]">
              {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} className="w-2 h-2 rounded-full" style={{ background: c }} />)}
              <span className="mx-auto -translate-x-4 font-meta text-[10px] tracking-wide text-[var(--color-text-secondary)] truncate">
                devahmedraza.com/?for={hovered || 'client'}
              </span>
            </div>
            <div
              className="relative aspect-[4/3] overflow-hidden bg-[var(--color-canvas)] transition-[clip-path] duration-500 ease-[cubic-bezier(0.7,0,0.2,1)]"
              style={{ clipPath: open ? 'inset(0 0 0 0)' : 'inset(0 50% 0 50%)' }}
            >
              <div ref={viewRef} className="absolute -inset-[8%]">
                {PERSONAS.map((p) => (
                  <img
                    key={p.id}
                    src={shotFor(p.id, theme)}
                    alt=""
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${hovered === p.id ? 'opacity-100' : 'opacity-0'}`}
                  />
                ))}
              </div>
              {/* glass: a faint sheen across the pane */}
              <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_38%,rgba(255,255,255,0)_70%,rgba(255,255,255,0.06)_100%)]" />
            </div>
          </div>
        );
      })()}

      {/* Flood used by the pick transition */}
      <div aria-hidden="true" className="pp-flood pointer-events-none fixed inset-0 z-40 origin-top will-change-transform bg-[var(--color-accent)] opacity-0" />
      {chosen && (
        <div className="fixed inset-0 z-50 pointer-events-none text-white">
          <OpeningLabel lead="Opening as" name={PERSONAS.find((p) => p.id === chosen).title} className="op-late" />
        </div>
      )}
    </div>
  );
};
