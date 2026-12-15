import { useEffect, useRef, useState } from 'react';
import { useSound } from '../../context/SoundContext';

const KEY = 'sound-hint-closed';
const SHOW_MS = 9000;
const closedBefore = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };
export const rememberMuted = () => { try { localStorage.setItem(KEY, '1'); } catch { /* storage off */ } };

/**
 * Browsers keep a page silent until the first click, so a reload or a shared link opens muted.
 * This says so next to the speaker. Phones have no speaker button, so there it carries its own.
 * Goes away by itself; closing it, or muting on purpose, keeps it away for good.
 */
export const SoundHint = () => {
  const { soundEnabled, toggleSound } = useSound();
  const [up, setUp] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    if (closedBefore()) return undefined;
    const show = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setUp(true);
        timer.current = setTimeout(() => setUp(false), SHOW_MS);
      }, 900);
    };
    if (window.__appReady) show();
    else window.addEventListener('app-ready', show, { once: true });
    return () => { clearTimeout(timer.current); window.removeEventListener('app-ready', show); };
  }, []);

  if (!up || soundEnabled) return null;

  const close = () => { rememberMuted(); setUp(false); };
  return (
    <div
      role="status"
      data-sound-hint
      onPointerEnter={() => clearTimeout(timer.current)}
      onFocus={() => clearTimeout(timer.current)}
      className="jv-pop max-md:[html[data-chat=open]_&]:hidden fixed z-[9000] left-4 bottom-28 md:left-[5.75rem] md:bottom-8 h-12 flex items-center rounded-full bg-[#0b0b0d] text-white border border-white/15 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.5)] pl-4 pr-1 text-sm whitespace-nowrap"
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="md:hidden max-[359px]:hidden mr-2.5 text-white/70">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" />
      </svg>
      <span>Sound is off</span>
      <button type="button" onClick={toggleSound} className="ml-3 h-9 px-3.5 rounded-full bg-white text-[#0b0b0d] font-medium hover:bg-white/85 active:scale-[0.97] transition">Turn on</button>
      <button type="button" onClick={close} aria-label="Keep the sound off" className="w-10 h-10 grid place-items-center text-white/60 hover:text-white">✕</button>
    </div>
  );
};
