import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Store, UserSearch, CodeXml, Compass } from 'lucide-react';
import { PERSONAS, usePersona } from '../../context/PersonaContext';

// One tile per persona: a colour and an icon, like profile avatars.
const LOOK = {
  client: { Icon: Store, bg: 'linear-gradient(135deg,#3157FF 0%,#7C9BFF 100%)' },
  recruiter: { Icon: UserSearch, bg: 'linear-gradient(135deg,#D99000 0%,#FFD25E 100%)' },
  developer: { Icon: CodeXml, bg: 'linear-gradient(135deg,#0B8F62 0%,#4FE0A2 100%)' },
  explorer: { Icon: Compass, bg: 'linear-gradient(135deg,#C92A62 0%,#FF8DB0 100%)' },
};

/**
 * Profile-picker style "Who's visiting?" screen. Used as the entry gate and
 * as the switcher opened from the navbar chip.
 */
export const PersonaPicker = ({ onPick }) => {
  const { persona } = usePersona();
  const ref = useRef(null);
  const [chosen, setChosen] = useState(null);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.pp-title', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.1 });
      gsap.from('.pp-tile', { y: 30, scale: 0.85, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'back.out(1.6)', delay: 0.25 });
      gsap.from('.pp-foot', { opacity: 0, duration: 0.8, delay: 0.9 });
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  const pick = (id) => {
    if (chosen) return;
    setChosen(id);
    if (reduced) return onPick(id);
    // The chosen profile grows, the rest fall away, then the site opens.
    const ctx = gsap.context(() => {
      gsap.to(`.pp-tile:not([data-id="${id}"])`, { opacity: 0, scale: 0.9, duration: 0.35, ease: 'power2.in' });
      gsap.to('.pp-title, .pp-foot', { opacity: 0, duration: 0.3 });
      gsap.to(`.pp-tile[data-id="${id}"] .pp-avatar`, { scale: 1.18, duration: 0.55, ease: 'power3.inOut' });
    }, ref);
    setTimeout(() => {
      onPick(id);
      ctx.revert();
      setChosen(null);
    }, 600);
  };

  return (
    <div ref={ref} className="min-h-full w-full bg-[#0b0b0d] text-white flex flex-col items-center justify-center px-6 py-16">
      <h2 className="pp-title font-display text-[clamp(2.25rem,5vw,3.75rem)] font-medium tracking-tight text-center mb-10 md:mb-14">
        Who&apos;s visiting?
      </h2>

      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8 md:gap-x-10" role="list">
        {PERSONAS.map((p) => {
          const { Icon, bg } = LOOK[p.id];
          return (
            <li key={p.id} className="pp-tile flex justify-center" data-id={p.id}>
              <button
                type="button"
                onClick={() => pick(p.id)}
                aria-label={`${p.title}: ${p.line}`}
                className="group flex flex-col items-center gap-3 focus:outline-none cursor-pointer"
              >
                <span
                  className="pp-avatar relative grid place-items-center w-[clamp(96px,13vw,150px)] aspect-square rounded-md ring-0 ring-white transition-[box-shadow,transform] duration-300 group-hover:ring-[3px] group-focus-visible:ring-[3px] group-hover:scale-[1.04]"
                  style={{ background: bg }}
                >
                  <Icon className="w-[42%] h-[42%] text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.25)]" strokeWidth={1.75} aria-hidden="true" />
                  <span aria-hidden="true" className="absolute inset-0 rounded-md bg-[radial-gradient(ellipse_at_30%_15%,rgba(255,255,255,0.35),transparent_55%)]" />
                </span>
                <span className="font-body text-base md:text-lg text-white/55 group-hover:text-white group-focus-visible:text-white transition-colors">
                  {p.title}
                </span>
                <span className="font-body text-xs text-white/35 max-w-[150px] text-center leading-snug hidden md:block opacity-0 group-hover:opacity-100 transition-opacity">
                  {p.line}
                </span>
                {persona === p.id && <span className="w-1.5 h-1.5 rounded-full bg-white/70" aria-label="Last time" />}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="pp-foot mt-12 md:mt-16 font-meta text-[11px] tracking-[0.18em] uppercase text-white/35">
        Switch any time from the menu
      </p>
    </div>
  );
};
