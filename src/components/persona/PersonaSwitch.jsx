import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { createPortal } from 'react-dom';
import { useLenis } from 'lenis/react';
import { PERSONAS, usePersona } from '../../context/PersonaContext';
import { PersonaPicker } from './PersonaPicker';
import { useSound } from '../../context/SoundContext';
import { openHome } from '../../utils/warmUp';

/** Navbar pill: "Viewing as Client ⟲". Opens the picker. */
export const PersonaChip = ({ className = '' }) => {
  const { persona, setPickerOpen } = usePersona();
  const label = PERSONAS.find((p) => p.id === persona)?.title;
  if (!label) return null;
  return (
    <button
      type="button"
      onClick={() => setPickerOpen(true)}
      className={`group inline-flex items-center gap-2 rounded-full border border-[var(--color-border-subtle)] px-3 py-1.5 text-[11px] tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] transition-colors ${className}`}
      aria-label={`Viewing as ${label}. Change`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
      <span className="hidden min-[1400px]:inline">VIEWING AS</span>
      <span className="text-[var(--color-text-primary)] uppercase">{label}</span>
      <span className="max-[359px]:hidden transition-transform duration-500 group-hover:rotate-180">⟲</span>
    </button>
  );
};

/** Full-screen picker shown when the chip is clicked. */
export const PersonaModal = () => {
  const { playPersona } = useSound();
  const { pickerOpen, setPickerOpen, setPersona } = usePersona();
  const lenis = useLenis();
  const ref = useRef(null);

  useEffect(() => {
    if (!pickerOpen) return;
    lenis?.stop();
    const onKey = (e) => e.key === 'Escape' && setPickerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [pickerOpen, lenis, setPickerOpen]);

  if (!pickerOpen) return null;

  // The picker's flood hides the swap; fade it off once the new home is in place.
  const pick = async (id) => {
    playPersona();
    await openHome(id, () => {
      setPersona(id);
      window.scrollTo(0, 0);
    });
    gsap.to(ref.current, { opacity: 0, duration: 0.45, ease: 'power2.out', onComplete: () => setPickerOpen(false) });
  };

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Who's visiting?"
      className="fixed inset-0 z-[9500] bg-[var(--color-canvas)] overflow-y-auto"
      data-lenis-prevent
    >
      <button
        type="button"
        onClick={() => setPickerOpen(false)}
        className="absolute top-6 right-6 md:top-8 md:right-10 z-10 font-meta text-xs tracking-widest text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
      >
        CLOSE ✕
      </button>
      <PersonaPicker onPick={pick} />
    </div>,
    document.body
  );
};
