import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { PERSONAS, usePersona } from '../../context/PersonaContext';

/**
 * "Who's visiting?" — replaces the old ENTER gate and doubles as the
 * persona switcher opened from the navbar chip.
 */
export const PersonaPicker = ({ onPick, compact = false }) => {
  const { persona } = usePersona();
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.pp-head .split-unit', { yPercent: 115, duration: 1.1, stagger: 0.06, ease: 'expo.out', delay: 0.1 });
      gsap.from('.pp-row', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.35 });
      gsap.from('.pp-rule', { scaleX: 0, transformOrigin: 'left center', duration: 1.2, stagger: 0.08, ease: 'expo.inOut', delay: 0.3 });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="w-full max-w-5xl mx-auto px-6 md:px-10 text-left">
      <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-6 md:mb-8">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
        00 / BEFORE WE START
      </div>
      <h2 className={`pp-head font-display leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-10 md:mb-14 ${compact ? 'text-[clamp(2.5rem,6vw,4.5rem)]' : 'text-[clamp(3rem,8vw,6.5rem)]'}`}>
        <span className="split-mask"><span className="split-unit">Who&apos;s</span></span>{' '}
        <span className="split-mask"><span className="split-unit">visiting?</span></span>
      </h2>

      <ul className="flex flex-col" role="list">
        {PERSONAS.map((p, i) => {
          const current = persona === p.id;
          return (
            <li key={p.id} className="relative">
              <div className="pp-rule h-px bg-[var(--color-border-strong)] opacity-40" />
              <button
                type="button"
                onClick={() => onPick(p.id)}
                className="pp-row group w-full grid grid-cols-[2.5rem_1fr_auto] md:grid-cols-[4rem_1fr_1.2fr_auto] items-center gap-4 py-5 md:py-7 text-left focus:outline-none focus-visible:bg-[var(--color-elevated)] cursor-pointer"
              >
                <span className="font-meta text-xs text-[var(--color-text-secondary)]">0{i + 1}</span>
                <span className="font-display text-3xl md:text-5xl tracking-tight text-[var(--color-text-primary)] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-3">
                  {p.title}
                  {current && <span className="ml-3 align-middle font-meta text-[10px] tracking-widest text-[var(--color-accent)]">LAST TIME</span>}
                </span>
                <span className="hidden md:block font-body text-base text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] transition-colors">
                  {p.line}
                </span>
                <span className="font-meta text-xl text-[var(--color-text-secondary)] group-hover:text-[var(--color-accent)] transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                  ↗
                </span>
                <span className="absolute left-0 bottom-0 h-[2px] w-0 bg-[var(--color-accent)] transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:w-full" />
              </button>
            </li>
          );
        })}
        <li className="pp-rule h-px bg-[var(--color-border-strong)] opacity-40" />
      </ul>
    </div>
  );
};
